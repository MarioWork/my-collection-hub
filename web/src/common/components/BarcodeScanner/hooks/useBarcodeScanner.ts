import { useEffect, useRef, useState } from 'react';
import { isCameraAvailable } from '@utils/funkoBarcodeUtils';
import { loadBarcodeReader, type BarcodeReader } from '../barcodeReader';
import { hasTorchLight, openScannerCamera, setTorchLight, stopStream, tuneForBarcodes } from '../scannerCamera';

export const ScannerStateUtil = {
  IDLE: 'idle',
  STARTING: 'starting',
  SCANNING: 'scanning',
  DENIED: 'denied',
  NO_CAMERA: 'no-camera',
  INSECURE: 'insecure',
  FAILED: 'failed',
} as const;
export type ScannerStateUtil = (typeof ScannerStateUtil)[keyof typeof ScannerStateUtil];

type Options = {
  onDetected: (barcode: string) => void;
};

const READ_INTERVAL_MS = 100;
// Two agreeing reads before one counts: cuts misreads on glossy boxes.
const CONFIRMATIONS_NEEDED = 2;

// The camera errors (DOMException names) that have their own message; any other is a plain failure.
const ERROR_STATE_MAP: Record<string, ScannerStateUtil> = {
  NotAllowedError: ScannerStateUtil.DENIED,
  SecurityError: ScannerStateUtil.DENIED,
  NotFoundError: ScannerStateUtil.NO_CAMERA,
  OverconstrainedError: ScannerStateUtil.NO_CAMERA,
};

function toScannerState(error: unknown): ScannerStateUtil {
  const name = error instanceof DOMException ? error.name : '';

  return ERROR_STATE_MAP[name] ?? ScannerStateUtil.FAILED;
}

function wait(milliseconds: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, milliseconds));
}

// Reads frame after frame until the scanner closes, one at a time. Frames with no read in between (a shaky hand) do
// not start the count again; only a different code does.
async function readUntilStopped(
  video: HTMLVideoElement,
  reader: BarcodeReader,
  isStopped: () => boolean,
  onRead: (barcode: string) => void,
): Promise<void> {
  let lastRead = '';
  let agreeingReads = 0;

  while (!isStopped()) {
    const barcode = await reader.read(video);

    if (isStopped()) return;

    if (barcode) {
      agreeingReads = barcode === lastRead ? agreeingReads + 1 : 1;
      lastRead = barcode;
    }

    if (agreeingReads >= CONFIRMATIONS_NEEDED) {
      agreeingReads = 0;
      onRead(barcode);
    }

    await wait(READ_INTERVAL_MS);
  }
}

// Owns the camera stream, the reader and the frame loop while mounted (the scanner shows only while its dialog
// is open). Hands back a ref for the <video> and the state.
export function useBarcodeScanner({ onDetected }: Options) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [state, setState] = useState<ScannerStateUtil>(ScannerStateUtil.IDLE);
  const [hasTorch, setHasTorch] = useState(false);
  const [isTorchOn, setIsTorchOn] = useState(false);
  const streamRef = useRef<MediaStream | null>(null);
  const onDetectedRef = useRef(onDetected);
  // Decided during render, not in an effect: the camera API is either there and secure, or it is not.
  const isAvailable = isCameraAvailable();
  const unavailableState = window.isSecureContext ? ScannerStateUtil.NO_CAMERA : ScannerStateUtil.INSECURE;

  useEffect(() => {
    onDetectedRef.current = onDetected;
  });

  useEffect(() => {
    if (!isAvailable) return undefined;

    const video = videoRef.current;
    let isCancelled = false;

    const start = async () => {
      setState(ScannerStateUtil.STARTING);

      try {
        const stream = await openScannerCamera();

        if (isCancelled || !video) {
          stopStream(stream);

          return;
        }

        streamRef.current = stream;
        video.srcObject = stream;

        const [reader] = await Promise.all([loadBarcodeReader(), video.play()]);
        const [track] = stream.getVideoTracks();

        if (isCancelled) return;

        if (track) {
          setHasTorch(hasTorchLight(track));
          await tuneForBarcodes(track);
        }

        setState(ScannerStateUtil.SCANNING);
        await readUntilStopped(
          video,
          reader,
          () => isCancelled,
          (barcode) => onDetectedRef.current(barcode),
        );
      } catch (error: unknown) {
        if (!isCancelled) setState(toScannerState(error));
      }
    };

    void start();

    return () => {
      isCancelled = true;
      stopStream(streamRef.current);
      streamRef.current = null;
      setIsTorchOn(false);
      setState(ScannerStateUtil.IDLE);
    };
  }, [isAvailable]);

  const toggleTorch = async () => {
    const [track] = streamRef.current?.getVideoTracks() ?? [];

    if (!track) return;

    const next = !isTorchOn;

    try {
      await setTorchLight(track, next);
      setIsTorchOn(next);
    } catch {
      setHasTorch(false);
    }
  };

  const effectiveState = isAvailable ? state : unavailableState;

  return { videoRef, state: effectiveState, hasTorch, isTorchOn, toggleTorch };
}
