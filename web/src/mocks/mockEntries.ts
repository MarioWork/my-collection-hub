// Entries of every section at once, as the API's `entries` table sees them: every section shares one id space, so a
// new entry of any section takes the next id after all of them. A new section adds its rows to entryRows().
import { ApiUrlParamsUtil, SectionUtil } from '@app-types/utility';
import { SECTION_ENTRY_NOUNS } from '@utils/sectionUtils';
import { isTrueParam } from './mockListUtils';
import { inCollections, noContent } from './mockResponses';
import { mockStore } from './mockStore';
import type { MockEntryRow } from './mockStore.type';

export function entryRows(): MockEntryRow[] {
  return [
    ...mockStore.funkos,
    ...mockStore.statues,
    ...mockStore.mediaTitles,
    ...mockStore.games,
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

// Removes an entry's items and images, as the API's delete does once the entry row goes.
function forgetEntryRows(entryId: number): void {
  mockStore.items = mockStore.items.filter((item) => item.entryId !== entryId);
  mockStore.images = mockStore.images.filter((image) => image.entryId !== entryId);
}

// Drops an entry's row from its section's table.
const SECTION_ROW_REMOVERS: Record<SectionUtil, (entryId: number) => void> = {
  [SectionUtil.FUNKO]: (entryId) => {
    mockStore.funkos = mockStore.funkos.filter((row) => row.id !== entryId);
  },
  [SectionUtil.STATUES]: (entryId) => {
    mockStore.statues = mockStore.statues.filter((row) => row.id !== entryId);
  },
  [SectionUtil.MEDIA]: (entryId) => {
    mockStore.mediaTitles = mockStore.mediaTitles.filter((row) => row.id !== entryId);
  },
  [SectionUtil.GAMES]: (entryId) => {
    mockStore.games = mockStore.games.filter((row) => row.id !== entryId);
  },
  [SectionUtil.LEGO]: (entryId) => {
    mockStore.legoSets = mockStore.legoSets.filter((row) => row.id !== entryId);
  },
  [SectionUtil.BOOKS]: (entryId) => {
    mockStore.books = mockStore.books.filter((row) => row.id !== entryId);
  },
};

// An entry gone with everything it had (items, images, its row), whatever its section: a forced collection delete.
export function removeEntry(entry: MockEntryRow): void {
  forgetEntryRows(entry.id);
  SECTION_ROW_REMOVERS[entry.section](entry.id);
}

// The API's 409 words for an entry still in collections, the collections by name: "The statue is in "Owned",
// "Wishlist". Send force=true ..."
function inCollectionsMessage(entryId: number, section: SectionUtil): string {
  const collectionIds = new Set(
    mockStore.items.filter((item) => item.entryId === entryId).map((item) => item.collectionId),
  );
  const places = mockStore.collections
    .filter((collection) => collectionIds.has(collection.id))
    .map((collection) => collection.name)
    .sort((first, second) => first.localeCompare(second))
    .map((name) => `"${name}"`);

  return `The ${SECTION_ENTRY_NOUNS[section]} is in ${places.join(', ')}. Send force=true to remove it from them and delete it`;
}

// Every section's DELETE: an entry in a collection needs force=true, which removes it from them first; then its
// items, images and row go. `removeRow` drops the row from its section's table.
export function deleteEntry(request: Request, entry: MockEntryRow, removeRow: () => void): Response {
  const isForced = isTrueParam(new URL(request.url).searchParams.get(ApiUrlParamsUtil.force));
  const isInCollections = mockStore.items.some((item) => item.entryId === entry.id);

  if (isInCollections && !isForced) return inCollections(inCollectionsMessage(entry.id, entry.section));

  forgetEntryRows(entry.id);
  removeRow();

  return noContent();
}
