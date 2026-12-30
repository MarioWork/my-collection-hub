import { FUNKO_ROUTES_PATHS } from '@application/routes/routesUtils';
import { expect, test } from '../fixtures/app.fixture';
import { ImageViewerPage } from '../pages/ImageViewerPage.page';

// The seed's first funko, which has two images.
const FUNKO_ID = '1';
// How far from its edge a pinned button may sit.
const EDGE_PX = 60;

// Touch screens once lost the buttons' pinned places, and the buttons pushed the image off the screen.
test('the image viewer centres the image, with the X in the corner and the arrows at the sides', async ({
  page,
  viewport,
}) => {
  const viewer = new ImageViewerPage(page);
  const width = viewport?.width ?? 0;

  await viewer.open(FUNKO_ROUTES_PATHS.detail(FUNKO_ID));
  await expect(viewer.image).toBeInViewport({ ratio: 1 });

  await expect
    .poll(async () => {
      const image = await viewer.image.boundingBox();
      const dialog = await viewer.dialog.boundingBox();

      if (!image || !dialog) return Infinity;

      return Math.abs(image.x + image.width / 2 - (dialog.x + dialog.width / 2));
    })
    .toBeLessThan(2);

  const close = await viewer.closeButton.boundingBox();
  const previous = await viewer.previousButton.boundingBox();
  const next = await viewer.nextButton.boundingBox();

  expect(close?.y).toBeLessThan(EDGE_PX);
  expect(close?.x).toBeGreaterThan(width - EDGE_PX);
  expect(previous?.x).toBeLessThan(EDGE_PX);
  expect(next?.x).toBeGreaterThan(width - EDGE_PX);
});
