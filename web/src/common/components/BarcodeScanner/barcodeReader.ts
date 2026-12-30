import { toPrintedBarcode } from '@utils/funkoBarcodeUtils';

export type BarcodeReader = {
  // The barcode in the video's current frame, or '' when there is none to read.
  read: (video: HTMLVideoElement) => Promise<string>;
};

// A part of the frame, as shares of its width and height, around its centre.
type FrameArea = { widthRatio: number; heightRatio: number };

// 1D retail formats only: faster, fewer false reads.
const FORMATS = ['ean_13', 'upc_a', 'upc_e', 'ean_8'] as const;
// The read window first, at full sharpness (a barcode held far away is small); then the whole frame, for one that is
// big, off-centre or upright.
const FRAME_AREAS: FrameArea[] = [
  { widthRatio: 0.8, heightRatio: 0.3 },
  { widthRatio: 1, heightRatio: 1 },
];
// Larger areas are shrunk to this first, so a frame never takes a phone long to read.
const MAX_LONG_EDGE_PX = 1920;
// Under the app's base path, so the reader is found when the site lives in a sub-folder (GitHub Pages). The file
// is copied there by scripts/copyWasm.ts.
const WASM_PATH = `${import.meta.env.BASE_URL}wasm/`;

function drawArea(video: HTMLVideoElement, canvas: HTMLCanvasElement, { widthRatio, heightRatio }: FrameArea): void {
  const width = video.videoWidth * widthRatio;
  const height = video.videoHeight * heightRatio;
  const left = (video.videoWidth - width) / 2;
  const top = (video.videoHeight - height) / 2;
  const scale = Math.min(1, MAX_LONG_EDGE_PX / Math.max(width, height));

  canvas.width = Math.round(width * scale);
  canvas.height = Math.round(height * scale);
  canvas
    .getContext('2d', { willReadFrequently: true })
    ?.drawImage(video, left, top, width, height, 0, 0, canvas.width, canvas.height);
}

// Loaded on demand so the ~1 MB reader stays out of every other page's bundle, and started right here, so a reader
// that cannot run fails now and not silently on every frame. The ponyfill runs everywhere: Safari's native detector
// is off by default and broken behind its flag.
export async function loadBarcodeReader(): Promise<BarcodeReader> {
  const { BarcodeDetector, prepareZXingModule } = await import('barcode-detector/ponyfill');

  await prepareZXingModule({
    overrides: { locateFile: (file: string) => `${WASM_PATH}${file}` },
    fireImmediately: true,
  });

  const detector = new BarcodeDetector({ formats: [...FORMATS] });
  const canvas = document.createElement('canvas');

  const read = async (video: HTMLVideoElement) => {
    const hasFrame = video.videoWidth > 0;

    if (!hasFrame) return '';

    for (const area of FRAME_AREAS) {
      drawArea(video, canvas, area);

      const [barcode] = await detector.detect(canvas);

      if (barcode) return toPrintedBarcode(barcode.rawValue);
    }

    return '';
  };

  return { read };
}
