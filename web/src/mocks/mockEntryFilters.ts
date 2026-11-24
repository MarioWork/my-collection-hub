// The list filters and sorts every section's list shares, as the API applies them before paging
// (lib/entryFilters.ts): `q` words over the shared fields plus the section's own names, the category, collection and
// tag id lists, the "what's missing" filters (no tags, no images), and the best-match and category sorts. A section's
// list handler adds its own filters and sorts on top.
import { ApiUrlParamsUtil, SortingDirectionUtil } from '@app-types/utility';
import { EntrySharedSortFields } from '@utils/entryListUtils';
import { idList, isTrueParam, orderWithEmptyLast } from './mockListUtils';
import { mockStore } from './mockStore';
import type { MockEntryRow, MockItemRow, MockNamedRow } from './mockStore.type';

const WORD_SEPARATOR = /\s+/;
const EXACT_NAME_RANK = 0;
const NAME_PREFIX_RANK = 1;
const OTHER_RANK = 2;

// The ids an item points at through one of its columns (its collection, its tags).
type ItemIdsReader = (item: MockItemRow) => number[];

// The request's names of the shared filters (each section's `*ApiSearchFields` values).
export type MockEntryFilterFields = {
  query: string;
  categoryId: string;
  collectionId: string;
  tagId: string;
  hasTags: string;
  hasImages: string;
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

// Exact name first, then a name that starts with the query, then the rest (the API's relevance order).
export function relevance(name: string, query: string): number {
  const lowered = name.toLowerCase();
  const wanted = query.toLowerCase();

  if (lowered === wanted) return EXACT_NAME_RANK;
  if (lowered.startsWith(wanted)) return NAME_PREFIX_RANK;

  return OTHER_RANK;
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

function hasTaggedCopy(entry: MockEntryRow): boolean {
  return itemsOf(entry.id).some((item) => item.tagIds.length > 0);
}

function hasImage(entry: MockEntryRow): boolean {
  return mockStore.images.some((image) => image.entryId === entry.id);
}

// A yes/no filter: every row passes when the request does not send it.
function matchesPresence(isPresent: boolean, param: string | null): boolean {
  return param === null || isPresent === isTrueParam(param);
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
  const hasTags = params.get(fields.hasTags);
  const hasImages = params.get(fields.hasImages);

  return entries
    .filter((entry) => matchesWords(entry, ownNames(entry), query, matchesWord))
    .filter((entry) => !categoryIds || (entry.categoryId !== null && categoryIds.includes(entry.categoryId)))
    .filter((entry) => !collectionIds || isInAny(entry, (item) => [item.collectionId], collectionIds))
    .filter((entry) => !tagIds || isInAny(entry, (item) => item.tagIds, tagIds))
    .filter((entry) => matchesPresence(hasTaggedCopy(entry), hasTags))
    .filter((entry) => matchesPresence(hasImage(entry), hasImages));
}

// What the shared sorts read from a listed entry (its API model).
type MockSortableEntry = { name: string; category: { name: string } | null };

// The rows in the order of a shared sort, or undefined when the request asks for the section's own one. With a
// search and no sort, best match, as the API defaults. Best match orders the tiers by the direction and names A–Z
// inside them; the category sort puts the entries with none last either way.
export function orderBySharedSort<Row extends MockSortableEntry>(
  rows: Row[],
  params: URLSearchParams,
  query: string,
): Row[] | undefined {
  // The API trims `q` before it ranks, so " hulk" still finds "Hulk" exact.
  const search = query.trim();
  const isSearching = search.length > 0;
  const defaultField = isSearching ? EntrySharedSortFields.RELEVANCE : undefined;
  const field = params.get(ApiUrlParamsUtil.sorting_fields) ?? defaultField;

  if (field === EntrySharedSortFields.CATEGORY)
    return orderWithEmptyLast(rows, (row) => row.category?.name ?? null, params);

  if (field !== EntrySharedSortFields.RELEVANCE) return undefined;

  const sign = params.get(ApiUrlParamsUtil.sortingDirection) === SortingDirectionUtil.DESC ? -1 : 1;
  const byRank = (row: Row, other: Row) => sign * (relevance(row.name, search) - relevance(other.name, search));

  return [...rows].sort((row, other) => byRank(row, other) || row.name.localeCompare(other.name));
}
