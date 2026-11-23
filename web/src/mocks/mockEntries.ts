// Entries of every section at once, as the API's `entries` table sees them: funkos and statues share one id space,
// so a new entry of any section takes the next id after all of them. A new section adds its rows to entryRows().
import { mockStore } from './mockStore';
import type { MockEntryRow } from './mockStore.type';

export function entryRows(): MockEntryRow[] {
  return [
    ...mockStore.funkos,
    ...mockStore.statues,
    ...mockStore.mediaTitles,
    ...mockStore.legoSets,
    ...mockStore.books,
  ];
}

export function findEntryRow(id: number | string): MockEntryRow | undefined {
  return entryRows().find((entry) => String(entry.id) === String(id));
}

export function nextEntryId(): number {
  return entryRows().reduce((highest, entry) => Math.max(highest, entry.id), 0) + 1;
}

// Removes an entry's items and photos, as the API's delete does once the entry row goes.
export function forgetEntryRows(entryId: number): void {
  mockStore.items = mockStore.items.filter((item) => item.entryId !== entryId);
  mockStore.images = mockStore.images.filter((image) => image.entryId !== entryId);
}

// The API's 409 words for an entry still in collections: "The statue is in "Owned". Send force=true ..."
export function inCollectionsMessage(entryId: number, noun: string): string {
  const collectionIds = new Set(
    mockStore.items.filter((item) => item.entryId === entryId).map((item) => item.collectionId),
  );
  const places = mockStore.collections
    .filter((collection) => collectionIds.has(collection.id))
    .map((collection) => `"${collection.name}"`);

  return `The ${noun} is in ${places.join(', ')}. Send force=true to remove it from them and delete it`;
}
