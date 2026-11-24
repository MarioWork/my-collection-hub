import { SectionUtil } from '@app-types/utility';
import { expect, test } from '../fixtures/app.fixture';
import { addSecondCopyOf, addWishlistCopyOf } from '../fixtures/copies.fixture';
import { CollectionDetailPage } from '../pages/CollectionDetailPage.page';

const OWNED_ID = '1';
const SEED_OWNED_FUNKO = 'Spider-Man';
const SEED_STATUE = 'Iron Man Mark III';
const SEED_STATUE_DETAILS = 'Sideshow · 1:4';

test('a collection page offers no way to add a funko or an item', async ({ page }) => {
  const collection = new CollectionDetailPage(page);

  await collection.goto(OWNED_ID);

  await expect(collection.main.getByRole('heading', { level: 1, name: 'Owned' })).toBeVisible();
  await expect(collection.addControls()).toHaveCount(0);
});

test.describe('with a second copy of the funko', () => {
  test.beforeEach(() => addWishlistCopyOf(SEED_OWNED_FUNKO));

  test('removing an item can be undone from the toast', async ({ page }) => {
    const collection = new CollectionDetailPage(page);

    await collection.goto(OWNED_ID);
    await collection.showAsList();
    await collection.removeItem(SEED_OWNED_FUNKO);

    await expect(collection.itemFor(SEED_OWNED_FUNKO)).toHaveCount(0);

    await collection.undo();

    await expect(collection.itemFor(SEED_OWNED_FUNKO)).toHaveCount(1);
  });
});

test.describe('in the Statues section, with a second copy of the statue', () => {
  let collectionId = '';

  test.beforeEach(() => {
    collectionId = String(addSecondCopyOf(SectionUtil.STATUES, SEED_STATUE));
  });

  test("an item shows the statue's maker and scale, and removing it can be undone", async ({ page }) => {
    const collection = new CollectionDetailPage(page);

    await collection.goto(collectionId, SectionUtil.STATUES);
    await collection.showAsList();

    await expect(collection.itemFor(SEED_STATUE)).toContainText(SEED_STATUE_DETAILS);

    await collection.removeItem(SEED_STATUE);

    await expect(collection.itemFor(SEED_STATUE)).toHaveCount(0);

    await collection.undo();

    await expect(collection.itemFor(SEED_STATUE)).toHaveCount(1);
  });
});

test('removing a funko’s last copy asks to delete the funko, and the page stays', async ({ page }) => {
  const collection = new CollectionDetailPage(page);

  await collection.goto(OWNED_ID);
  await collection.showAsList();
  await collection.removeItem(SEED_OWNED_FUNKO);

  await expect(collection.lastCopyDialog(SEED_OWNED_FUNKO)).toContainText(`Delete ${SEED_OWNED_FUNKO} and its images?`);

  await collection.confirmDeleteEntry(SEED_OWNED_FUNKO);

  await expect(collection.lastCopyDialog(SEED_OWNED_FUNKO)).toHaveCount(0);
  await expect(collection.itemFor(SEED_OWNED_FUNKO)).toHaveCount(0);
  await expect(collection.main.getByRole('heading', { level: 1, name: 'Owned' })).toBeVisible();
});
