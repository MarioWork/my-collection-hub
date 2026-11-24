import type { SectionUtil } from '@app-types/utility';
import { entryRows } from '@mocks/mockEntries';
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

// A second copy of an entry of any section, in the other of its section's built-in collections (Owned or Wishlist):
// its first copy can then be removed. Returns the id of the collection holding that first copy.
export function addSecondCopyOf(section: SectionUtil, entryName: string): number {
  const entry = entryRows().find((row) => row.section === section && row.name === entryName);
  const firstCopy = mockStore.items.find((item) => item.entryId === entry?.id);
  const otherBuiltIn = mockStore.collections.find(
    (collection) => collection.section === section && collection.isBuiltIn && collection.id !== firstCopy?.collectionId,
  );
  const id = Math.max(...mockStore.items.map((item) => item.id)) + 1;

  if (!firstCopy || !otherBuiltIn) throw new Error(`No copy of ${entryName} in the mock store`);

  mockStore.items.push({ ...firstCopy, id, collectionId: otherBuiltIn.id, tagIds: [] });

  return firstCopy.collectionId;
}
