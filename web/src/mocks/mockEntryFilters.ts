// The list filters every section's catalogue shares, as the API applies them before paging (lib/entryFilters.ts):
// `q` words over the shared fields plus the section's own names, and the category, collection and tag id lists. A
// section's list handler adds its own filters on top.
import { idList } from './mockListUtils';
import { mockStore } from './mockStore';
import type { MockEntryRow, MockItemRow, MockNamedRow } from './mockStore.type';

const WORD_SEPARATOR = /\s+/;

// The ids an item points at through one of its columns (its collection, its tags).
type ItemIdsReader = (item: MockItemRow) => number[];

// The request's names of the shared filters (each section's `*ApiSearchFields` values).
export type MockEntryFilterFields = {
  query: string;
  categoryId: string;
  collectionId: string;
  tagId: string;
};

// A details column against a list filter (`format=VINYL,CD`, `platformId=1,2`): every row passes when the request
// does not send it, and a row with no value never matches one.
export function isOneOf(value: string | number | null, wanted: (string | number)[] | undefined): boolean {
  return !wanted || (value !== null && wanted.includes(value));
}

// The name of the row with that id, '' when there is none.
export function nameOf(rows: MockNamedRow[], id: number | null): string {
  return rows.find((row) => row.id === id)?.name ?? '';
}

function itemsOf(entryId: number): MockItemRow[] {
  return mockStore.items.filter((item) => item.entryId === entryId);
}

// Everything one search word may hit: name, category, collection, tag, and the section's own names.
function searchableText(entry: MockEntryRow, ownNames: string[]): string {
  const items = itemsOf(entry.id);
  const collectionNames = items.map((item) => nameOf(mockStore.collections, item.collectionId));
  const tagNames = items.flatMap((item) => item.tagIds.map((tagId) => nameOf(mockStore.tags, tagId)));

  return [entry.name, nameOf(mockStore.categories, entry.categoryId), ...ownNames, ...collectionNames, ...tagNames]
    .join(' ')
    .toLowerCase();
}

// One search word against one entry, beyond the text (a book's ISBN typed with hyphens).
type MockWordMatch<Entry extends MockEntryRow> = (entry: Entry, word: string) => boolean;

function matchesWords<Entry extends MockEntryRow>(
  entry: Entry,
  ownNames: string[],
  query: string,
  matchesWord: MockWordMatch<Entry>,
): boolean {
  const words = query.toLowerCase().split(WORD_SEPARATOR).filter(Boolean);
  const text = searchableText(entry, ownNames);

  return words.every((word) => text.includes(word) || matchesWord(entry, word));
}

const NO_WORD_MATCH = () => false;

function isInAny(entry: MockEntryRow, read: ItemIdsReader, ids: number[]): boolean {
  return itemsOf(entry.id).some((item) => read(item).some((id) => ids.includes(id)));
}

// The entries that pass the shared filters. `ownNames` gives what else a search word may hit in one entry (a statue's
// maker and scale); `matchesWord`, a word that hits some other way.
export function filterEntries<Entry extends MockEntryRow>(
  entries: Entry[],
  params: URLSearchParams,
  fields: MockEntryFilterFields,
  ownNames: (entry: Entry) => string[],
  matchesWord: MockWordMatch<Entry> = NO_WORD_MATCH,
): Entry[] {
  const query = params.get(fields.query) ?? '';
  const categoryIds = idList(params.get(fields.categoryId));
  const collectionIds = idList(params.get(fields.collectionId));
  const tagIds = idList(params.get(fields.tagId));

  return entries
    .filter((entry) => matchesWords(entry, ownNames(entry), query, matchesWord))
    .filter((entry) => !categoryIds || (entry.categoryId !== null && categoryIds.includes(entry.categoryId)))
    .filter((entry) => !collectionIds || isInAny(entry, (item) => [item.collectionId], collectionIds))
    .filter((entry) => !tagIds || isInAny(entry, (item) => item.tagIds, tagIds));
}
