import { ApiUrlParamsUtil } from '@app-types/utility';
import type { SortOption } from '@components/SortSelect';
import { useListParams } from '@hooks/useListParams';
import { StatueApiSearchFields } from '@services/statueService/statueService';
import { STATUE_FILTER_FIELDS } from '../statueListUtils';

type StatueFilterField = (typeof STATUE_FILTER_FIELDS)[number];

// The statue list's search, filters and sort in the URL: reading them, and changing one (which goes back to page 1).
export function useStatueListParams() {
  const { getParam, setParams, clearParams } = useListParams();
  const query = getParam(StatueApiSearchFields.QUERY) ?? '';
  const filterValues = Object.fromEntries(STATUE_FILTER_FIELDS.map((field) => [field, getParam(field)])) as Record<
    StatueFilterField,
    string | undefined
  >;
  const isFiltered = query.length > 0 || STATUE_FILTER_FIELDS.some((field) => filterValues[field] !== undefined);

  const setQuery = (value: string) => setParams({ [StatueApiSearchFields.QUERY]: value }, { isTyping: true });

  const setFilter = (field: StatueFilterField, value: string | undefined) => setParams({ [field]: value });

  const setSort = ({ field, direction }: SortOption) =>
    setParams({ [ApiUrlParamsUtil.sorting_fields]: field, [ApiUrlParamsUtil.sortingDirection]: direction });

  const clearFilters = () => clearParams([StatueApiSearchFields.QUERY, ...STATUE_FILTER_FIELDS]);

  return { query, filterValues, isFiltered, setQuery, setFilter, setSort, clearFilters };
}
