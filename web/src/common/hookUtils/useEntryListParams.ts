import { ApiUrlParamsUtil } from '@app-types/utility';
import type { SortOption } from '@components/SortSelect';
import { useListParams, type ParamUpdates } from '@hooks/useListParams';
import {
  ENTRY_PRESENCE_FIELDS,
  ENTRY_QUERY_PARAM,
  EntrySharedSortFields,
  type EntryPresenceUpdates,
  type EntryPresenceValues,
} from '@utils/entryListUtils';

// A section's list's search, filters and sort in the URL: reading them, and changing one (which goes back to page 1).
// `filterFields` are the section's own dropdowns (category, collection, maker...); the "what's missing" filters
// (tag, images) are the same in every section.
export function useEntryListParams<Field extends string>(filterFields: readonly Field[]) {
  const { getParam, setParams } = useListParams();

  const query = getParam(ENTRY_QUERY_PARAM) ?? '';
  const filterValues = Object.fromEntries(filterFields.map((field) => [field, getParam(field)])) as Record<
    Field,
    string | undefined
  >;
  const presenceValues = Object.fromEntries(
    ENTRY_PRESENCE_FIELDS.map((field) => [field, getParam(field)]),
  ) as EntryPresenceValues;

  const allFilterFields = [...filterFields, ...ENTRY_PRESENCE_FIELDS];
  const activeFilterCount = allFilterFields.filter((field) => getParam(field) !== undefined).length;
  const isFiltered = query.length > 0 || activeFilterCount > 0;

  // Best match means nothing without a search: with the search gone, the sort goes back to the list's default.
  const sortWithoutSearch = (): ParamUpdates => {
    const isBestMatch = getParam(ApiUrlParamsUtil.sorting_fields) === EntrySharedSortFields.RELEVANCE;

    if (!isBestMatch) return {};

    return { [ApiUrlParamsUtil.sorting_fields]: undefined, [ApiUrlParamsUtil.sortingDirection]: undefined };
  };

  const setQuery = (value: string) => {
    const sortUpdates = value ? {} : sortWithoutSearch();

    setParams({ [ENTRY_QUERY_PARAM]: value, ...sortUpdates }, { isTyping: true });
  };

  const setFilter = (field: Field, value: string | undefined) => setParams({ [field]: value });

  // Several params in one URL change: picking "No tags" clears the tag id and sets `hasTags` together.
  const setPresence = (updates: EntryPresenceUpdates) => setParams(updates);

  const setSort = ({ field, direction }: SortOption) =>
    setParams({ [ApiUrlParamsUtil.sorting_fields]: field, [ApiUrlParamsUtil.sortingDirection]: direction });

  const clearFilters = () => {
    const clearedFilters = Object.fromEntries([ENTRY_QUERY_PARAM, ...allFilterFields].map((key) => [key, undefined]));

    setParams({ ...clearedFilters, ...sortWithoutSearch() });
  };

  return {
    query,
    filterValues,
    presenceValues,
    activeFilterCount,
    isFiltered,
    setQuery,
    setFilter,
    setPresence,
    setSort,
    clearFilters,
  };
}
