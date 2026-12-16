import { useEffect, useRef, useState } from 'react';

export const CameraStateUtil = {
  STARTING: 'starting',
  READY: 'ready',
  DENIED: 'denied',
  NO_CAMERA: 'no-camera',
  INSECURE: 'insecure',
  FAILED: 'failed',
} as const;
export type CameraStateUtil = (typeof CameraStateUtil)[keyof typeof CameraStateUtil];

// As large as the camera gives: the server keeps a 2000 px size, so a smaller frame would look soft.
const VIDEO_CONSTRAINTS: MediaTrackConstraints = {
  facingMode: { ideal: 'environment' },
  width: { ideal: 4096 },
  height: { ideal: 4096 },
};
const IMAGE_TYPE = 'image/jpeg';
const IMAGE_QUALITY = 0.92;
const FILE_NAME_PREFIX = 'camera';

// The camera errors (DOMException names) that have their own message; any other is a plain failure.
const ERROR_STATE_MAP: Record<string, CameraStateUtil> = {
  NotAllowedError: CameraStateUtil.DENIED,
  SecurityError: CameraStateUtil.DENIED,
  NotFoundError: CameraStateUtil.NO_CAMERA,
  OverconstrainedError: CameraStateUtil.NO_CAMERA,
};

function toCameraState(error: unknown): CameraStateUtil {
  const name = error instanceof DOMException ? error.name : '';

  return ERROR_STATE_MAP[name] ?? CameraStateUtil.FAILED;
}

function isCameraAvailable(): boolean {
  const hasMediaDevices =
    typeof navigator !== 'undefined' && typeof navigator.mediaDevices?.getUserMedia === 'function';

  return hasMediaDevices && window.isSecureContext;
}

function stopStream(stream: MediaStream | null): void {
  for (const track of stream?.getTracks() ?? []) track.stop();
}

function canvasToBlob(canvas: HTMLCanvasElement): Promise<Blob | null> {
  return new Promise((resolve) => canvas.toBlob(resolve, IMAGE_TYPE, IMAGE_QUALITY));
}

// The video's current frame, at the camera's full size, as a JPEG file; undefined before the first frame.
async function captureFrame(video: HTMLVideoElement | null): Promise<File | undefined> {
  const hasFrame = video !== null && video.videoWidth > 0;

  if (!hasFrame) return undefined;

  const canvas = document.createElement('canvas');

  canvas.width = video.videoWidth;
  canvas.height = video.videoHeight;
  canvas.getContext('2d')?.drawImage(video, 0, 0);

  const blob = await canvasToBlob(canvas);

  if (!blob) return undefined;

  return new File([blob], `${FILE_NAME_PREFIX}-${crypto.randomUUID()}.jpg`, { type: IMAGE_TYPE });
}

// Owns the camera stream while mounted (the camera dialog mounts it only while open). Hands back a ref for the
// <video>, the state, and `capture`, which reads the current frame as a file.
export function useCamera() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [state, setState] = useState<CameraStateUtil>(CameraStateUtil.STARTING);
  // Decided during render, not in an effect: the camera API is either there and secure, or it is not.
  const isAvailable = isCameraAvailable();
  const unavailableState = window.isSecureContext ? CameraStateUtil.NO_CAMERA : CameraStateUtil.INSECURE;

  useEffect(() => {
    if (!isAvailable) return undefined;

    const video = videoRef.current;
    let stream: MediaStream | null = null;
    let isCancelled = false;

    const start = async () => {
      try {
        stream = await navigator.mediaDevices.getUserMedia({ audio: false, video: VIDEO_CONSTRAINTS });

        if (isCancelled || !video) {
          stopStream(stream);

          return;
        }

        video.srcObject = stream;
        await video.play();
        setState(CameraStateUtil.READY);
      } catch (error: unknown) {
        if (!isCancelled) setState(toCameraState(error));
      }
    };

    void start();

    return () => {
      isCancelled = true;
      stopStream(stream);
    };
  }, [isAvailable]);

  const effectiveState = isAvailable ? state : unavailableState;

  return { videoRef, state: effectiveState, capture: () => captureFrame(videoRef.current) };
}
