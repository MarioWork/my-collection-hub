import { mockStore } from '@mocks/mockStore';

// Test data for the copies of seeded funkos. Every seeded funko has exactly one copy, which a removal cannot take
// (its last copy); these add more, straight in the mock store the network fixture serves.

const WISHLIST_ID = 2;

// A second copy of the funko, in the Wishlist: its first copy can then be removed (and its Undo tried).
export function addWishlistCopyOf(funkoName: string): void {
  const funko = mockStore.funkos.find((row) => row.name === funkoName);
  const firstCopy = mockStore.items.find((item) => item.entryId === funko?.id);
  const id = Math.max(...mockStore.items.map((item) => item.id)) + 1;

  if (!firstCopy) throw new Error(`No copy of ${funkoName} in the mock store`);

  mockStore.items.push({ ...firstCopy, id, collectionId: WISHLIST_ID, tagIds: [] });
}
