import { ApiUrlParamsUtil, SortingDirectionUtil } from '@app-types/utility';
import type { SortField, SortOption } from '@components/SortSelect';
import { readSortDirection, readSortField } from '@utils/listParamsUtils';
import { ALPHABETICAL_LABELS } from '@utils/sortUtils';

// What every section's list shares with the API's (api/src/lib/entryFilters.ts), under the same wire names in every
// section's service: the search, the "what's missing" filters and the best-match and category sorts.
export const ENTRY_QUERY_PARAM = 'q';

// A tag on any of the entry's copies (or none: `hasTags=false`), and an image.
export const EntryPresenceFields = {
  TAG_ID: 'tagId',
  HAS_TAGS: 'hasTags',
  HAS_IMAGES: 'hasImages',
} as const;
export type EntryPresenceField = (typeof EntryPresenceFields)[keyof typeof EntryPresenceFields];

export const ENTRY_PRESENCE_FIELDS = Object.values(EntryPresenceFields);

export type EntryPresenceValues = Record<EntryPresenceField, string | undefined>;
export type EntryPresenceUpdates = Partial<EntryPresenceValues>;

export const EntrySharedSortFields = {
  RELEVANCE: 'RELEVANCE',
  CATEGORY: 'CATEGORY',
} as const;

// Exact name, then names starting with the search, then the rest. One order only.
export const BEST_MATCH_SORT_FIELD: SortField = {
  field: EntrySharedSortFields.RELEVANCE,
  label: 'Best match',
  defaultDirection: SortingDirectionUtil.ASC,
};

// By the category's name ("Theme" in Lego), the entries with none last either way.
export function categorySortField(label: string): SortField {
  return {
    field: EntrySharedSortFields.CATEGORY,
    label,
    defaultDirection: SortingDirectionUtil.ASC,
    directionLabels: ALPHABETICAL_LABELS,
  };
}

// The sorts the menu offers: best match only while searching, as there is nothing to match otherwise.
export function sortFieldsForQuery(sortFields: SortField[], query: string): SortField[] {
  if (query) return sortFields;

  return sortFields.filter((sortField) => sortField.field !== EntrySharedSortFields.RELEVANCE);
}

type EntryListSort<Field extends string> = { field: Field; direction: SortingDirectionUtil };

type EntryListSortDefaults<Field extends string> = {
  // The sort while searching (best match).
  search: EntryListSort<Field>;
  // The sort otherwise.
  browse: EntryListSort<Field>;
};

// The URL's sort when it names one the list knows; otherwise best match while searching and the list's own default
// when not, as the API does when no sort is sent.
export function readEntryListSort<Field extends string>(
  searchParams: URLSearchParams,
  sortFields: readonly Field[],
  defaults: EntryListSortDefaults<Field>,
): EntryListSort<Field> & SortOption {
  const field = readSortField(searchParams.get(ApiUrlParamsUtil.sorting_fields) ?? '', sortFields);
  const isSearching = Boolean(searchParams.get(ENTRY_QUERY_PARAM));
  const fallback = isSearching ? defaults.search : defaults.browse;

  if (!field) return fallback;

  const direction = readSortDirection(searchParams.get(ApiUrlParamsUtil.sortingDirection) ?? '');

  return { field, direction: direction ?? fallback.direction };
}
