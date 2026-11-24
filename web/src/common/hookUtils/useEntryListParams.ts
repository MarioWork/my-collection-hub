import { ApiUrlParamsUtil } from '@app-types/utility';
import type { SortOption } from '@components/SortSelect';
import { useListParams } from '@hooks/useListParams';
import {
  ENTRY_PRESENCE_FIELDS,
  ENTRY_QUERY_PARAM,
  type EntryPresenceUpdates,
  type EntryPresenceValues,
} from '@utils/entryListUtils';

// A section's list's search, filters and sort in the URL: reading them, and changing one (which goes back to page 1).
// `filterFields` are the section's own dropdowns (category, collection, maker...); the "what's missing" filters
// (tag, images) are the same in every section.
export function useEntryListParams<Field extends string>(filterFields: readonly Field[]) {
  const { getParam, setParams, clearParams } = useListParams();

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

  const setQuery = (value: string) => setParams({ [ENTRY_QUERY_PARAM]: value }, { isTyping: true });

  const setFilter = (field: Field, value: string | undefined) => setParams({ [field]: value });

  // Several params in one URL change: picking "No tags" clears the tag id and sets `hasTags` together.
  const setPresence = (updates: EntryPresenceUpdates) => setParams(updates);

  const setSort = ({ field, direction }: SortOption) =>
    setParams({ [ApiUrlParamsUtil.sorting_fields]: field, [ApiUrlParamsUtil.sortingDirection]: direction });

  const clearFilters = () => clearParams([ENTRY_QUERY_PARAM, ...allFilterFields]);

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
