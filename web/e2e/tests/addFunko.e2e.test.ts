import path from 'node:path';
import { expect, test } from '../fixtures/app.fixture';
import { AddPage } from '../pages/AddPage.page';
import { FunkoDetailPage } from '../pages/FunkoDetailPage.page';

const IMAGES = ['front.png', 'back.png'].map((file) => path.join(import.meta.dirname, '../fixtures/photos', file));

test('adds a funko by hand with two images into two collections, their copies holding the same details, in one save', async ({
  page,
}) => {
  const add = new AddPage(page);
  const detail = new FunkoDetailPage(page);

  await add.goto();
  await add.fillDetails({ name: 'Test Pop', number: '999', categoryName: 'Pop! Games', seriesName: 'Super Mario' });
  await add.chooseImages(IMAGES);

  await expect(add.imagesToUpload()).toHaveCount(IMAGES.length);
  await expect.poll(() => add.pickedCollectionNames()).toEqual(['Owned']);

  await add.pickCollection('Wishlist');
  await expect.poll(() => add.pickedCollectionNames()).toEqual(['Owned', 'Wishlist']);
  await add.fillPrice('14.99');
  await add.save();

  await expect(add.savedCard).toContainText('Test Pop');
  await expect(add.savedCard).toContainText('Saved to Owned, Wishlist.');
  await expect(add.savedCard.getByRole('img', { name: 'Test Pop' })).toBeVisible();

  await add.openSavedFunko('Test Pop');

  await expect(detail.title).toHaveText('Test Pop');
  await expect(page.getByText('#999', { exact: true })).toBeVisible();
  await expect(page.getByRole('main')).toContainText('14,99');
});

test('"Add another" opens an empty form that keeps the collections picked last time, for this visit only', async ({
  page,
}) => {
  const add = new AddPage(page);

  await add.goto();
  await add.fillDetails({ name: 'First Pop', number: '1', categoryName: 'Pop! Games', seriesName: 'Super Mario' });
  await add.chooseImages(IMAGES.slice(0, 1));
  await add.dropLastCollection();
  await add.pickCollection('Wishlist');
  await add.save();

  await expect(add.savedCard).toContainText('Saved to Wishlist.');

  await add.addAnother();

  await expect(page.getByLabel('Name', { exact: true })).toHaveValue('');
  await expect.poll(() => add.pickedCollectionNames()).toEqual(['Wishlist']);

  // Only for this visit: opening Add again starts from the section's default collection.
  await add.goto();

  await expect.poll(() => add.pickedCollectionNames()).toEqual(['Owned']);
});

test('the Add page opens straight on the funko form', async ({ page }) => {
  const add = new AddPage(page);

  await add.goto();

  await expect(page.getByRole('heading', { level: 1 })).toHaveText('New funko');
  await expect(page.getByLabel('Name', { exact: true })).toBeVisible();
});
