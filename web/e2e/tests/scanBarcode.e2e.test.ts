import { expect, test } from '../fixtures/app.fixture';
import { showBarcodeToCamera, type CameraScene } from '../fixtures/barcodeCamera.fixture';
import { AddPage } from '../pages/AddPage.page';

const BARCODE = '889698123457';
const CENTRED: CameraScene = { barcode: BARCODE, widthRatio: 0.4, centreYRatio: 0.5, rotationDegrees: 0 };

const SCENES: Record<string, CameraScene> = {
  'in the window': CENTRED,
  'off-centre': { ...CENTRED, centreYRatio: 0.2 },
  'held upright': { ...CENTRED, widthRatio: 0.6, rotationDegrees: 90 },
  'filling the frame': { ...CENTRED, widthRatio: 0.85 },
};

for (const [name, scene] of Object.entries(SCENES)) {
  test(`scanning a barcode ${name} fills the field with the printed digits and closes the camera`, async ({ page }) => {
    const add = new AddPage(page);

    await showBarcodeToCamera(page, scene);
    await add.goto();
    await add.openScanner();

    await expect(add.barcodeField).toHaveValue(BARCODE);
    await expect(add.scanner).toBeHidden();
  });
}

test('says so when the barcode reader cannot start, instead of showing a camera that never reads', async ({ page }) => {
  const add = new AddPage(page);

  await showBarcodeToCamera(page, CENTRED);
  // A static file, not an API endpoint, so no MSW handler covers it.
  await page.route('**/wasm/*.wasm', (route) => route.abort());
  await add.goto();
  await add.openScanner();

  await expect(add.scanner).toContainText('The scanner could not start');
});
