import type { Page } from '@playwright/test';

export type CameraScene = {
  // A 12-digit UPC-A with a right check digit (the reader refuses any other).
  barcode: string;
  // The barcode's width as a share of the frame's.
  widthRatio: number;
  // Its centre, as a share of the frame's height from the top.
  centreYRatio: number;
  rotationDegrees: number;
};

// Swaps the camera for a portrait phone frame (full HD, slightly soft) showing one barcode. Call before opening the page.
export async function showBarcodeToCamera(page: Page, scene: CameraScene): Promise<void> {
  await page.addInitScript(({ barcode, widthRatio, centreYRatio, rotationDegrees }: CameraScene) => {
    const FRAME = { width: 1080, height: 1920 };
    const MODULES = 95;
    const QUIET_MODULES = 9;
    const REDRAW_MS = 50;
    const LEFT_CODES = [
      '0001101',
      '0011001',
      '0010011',
      '0111101',
      '0100011',
      '0110001',
      '0101111',
      '0111011',
      '0110111',
      '0001011',
    ];
    const codeOf = (digit: string) => LEFT_CODES[Number(digit)] ?? '';
    const inverted = (bits: string) => [...bits].map((bit) => (bit === '1' ? '0' : '1')).join('');
    const left = [...barcode.slice(0, 6)].map(codeOf).join('');
    const right = [...barcode.slice(6)].map((digit) => inverted(codeOf(digit))).join('');
    const bars = `101${left}01010${right}101`;

    const drawFrame = (context: CanvasRenderingContext2D) => {
      const moduleWidth = (FRAME.width * widthRatio) / MODULES;
      const width = moduleWidth * MODULES;
      const height = width / 2;
      const quiet = moduleWidth * QUIET_MODULES;

      context.fillStyle = 'firebrick';
      context.fillRect(0, 0, FRAME.width, FRAME.height);
      context.save();
      context.translate(FRAME.width / 2, FRAME.height * centreYRatio);
      context.rotate((rotationDegrees * Math.PI) / 180);
      context.filter = 'blur(1px)';
      context.fillStyle = 'white';
      context.fillRect(-width / 2 - quiet, -height / 2 - quiet, width + 2 * quiet, height + 2 * quiet);
      context.fillStyle = 'black';

      [...bars].forEach((bar, index) => {
        if (bar === '1') context.fillRect(-width / 2 + index * moduleWidth, -height / 2, moduleWidth, height);
      });

      context.restore();
    };

    navigator.mediaDevices.getUserMedia = () => {
      const canvas = document.createElement('canvas');
      const context = canvas.getContext('2d');

      canvas.width = FRAME.width;
      canvas.height = FRAME.height;

      if (context) {
        drawFrame(context);
        // A canvas stream sends a frame only when something is drawn.
        setInterval(() => drawFrame(context), REDRAW_MS);
      }

      return Promise.resolve(canvas.captureStream());
    };
  }, scene);
}
