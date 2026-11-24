import { mockStore } from '@mocks/mockStore';
import { expect, test } from '../fixtures/app.fixture';
import { CollectionDetailPage } from '../pages/CollectionDetailPage.page';

const OWNED_ID = '1';
const WISHLIST_ID = 2;
const SEED_OWNED_FUNKO = 'Spider-Man';

// Every seeded funko has one copy; a second one, in the Wishlist, makes its Owned copy removable.
function addWishlistCopyOf(funkoName: string) {
  const funko = mockStore.funkos.find((row) => row.name === funkoName);
  const ownedCopy = mockStore.items.find((item) => item.entryId === funko?.id);
  const id = Math.max(...mockStore.items.map((item) => item.id)) + 1;

  if (!ownedCopy) throw new Error(`No copy of ${funkoName} in the mock store`);

  mockStore.items.push({ ...ownedCopy, id, collectionId: WISHLIST_ID, tagIds: [] });
}

test('a collection page offers no way to add a funko or an item', async ({ page }) => {
  const collection = new CollectionDetailPage(page);

  await collection.goto(OWNED_ID);

  await expect(collection.main.getByRole('heading', { level: 1, name: 'Owned' })).toBeVisible();
  await expect(collection.addControls()).toHaveCount(0);
});

test('removing an item can be undone from the toast', async ({ page }) => {
  const collection = new CollectionDetailPage(page);

  addWishlistCopyOf(SEED_OWNED_FUNKO);
  await collection.goto(OWNED_ID);
  await collection.showAsList();
  await collection.removeItem(SEED_OWNED_FUNKO);

  await expect(collection.itemFor(SEED_OWNED_FUNKO)).toHaveCount(0);

  await collection.undo();

  await expect(collection.itemFor(SEED_OWNED_FUNKO)).toHaveCount(1);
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
