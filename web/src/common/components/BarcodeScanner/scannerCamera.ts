// Camera settings that phones have but TypeScript's DOM types leave out.
type PhoneCameraCapabilities = MediaTrackCapabilities & {
  torch?: boolean;
  zoom?: { min: number; max: number };
  focusMode?: string[];
};

type PhoneCameraSettings = MediaTrackConstraintSet & { torch?: boolean; zoom?: number; focusMode?: string };

// Full HD: a phone cannot focus up close, so the barcode is held some way off and is small in the frame. More than
// this makes each read slow without reading more.
const VIDEO_CONSTRAINTS: MediaTrackConstraints = {
  facingMode: { ideal: 'environment' },
  width: { ideal: 1920 },
  height: { ideal: 1080 },
};
const CONTINUOUS_FOCUS = 'continuous';
// Fills the window with the barcode from a distance the phone can focus at.
const ZOOM_FACTOR = 2;

function readCapabilities(track: MediaStreamTrack): PhoneCameraCapabilities {
  // Older Firefox has no getCapabilities.
  return typeof track.getCapabilities === 'function' ? track.getCapabilities() : {};
}

async function applySettings(track: MediaStreamTrack, settings: PhoneCameraSettings): Promise<void> {
  await track.applyConstraints({ advanced: [settings] });
}

export function openScannerCamera(): Promise<MediaStream> {
  return navigator.mediaDevices.getUserMedia({ audio: false, video: VIDEO_CONSTRAINTS });
}

export function stopStream(stream: MediaStream | null): void {
  for (const track of stream?.getTracks() ?? []) track.stop();
}

export function hasTorchLight(track: MediaStreamTrack): boolean {
  return readCapabilities(track).torch === true;
}

export async function setTorchLight(track: MediaStreamTrack, isOn: boolean): Promise<void> {
  await applySettings(track, { torch: isOn });
}

// Zooms in and keeps focusing, where the camera can. Only a help: a camera that refuses still scans.
export async function tuneForBarcodes(track: MediaStreamTrack): Promise<void> {
  const { zoom, focusMode } = readCapabilities(track);

  try {
    if (focusMode?.includes(CONTINUOUS_FOCUS)) await applySettings(track, { focusMode: CONTINUOUS_FOCUS });

    if (zoom) await applySettings(track, { zoom: Math.min(Math.max(zoom.min, 1) * ZOOM_FACTOR, zoom.max) });
  } catch {
    // Kept as the camera had it.
  }
}
