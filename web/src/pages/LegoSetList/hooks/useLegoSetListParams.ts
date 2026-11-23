import { ApiUrlParamsUtil } from '@app-types/utility';
import type { SortOption } from '@components/SortSelect';
import { useListParams } from '@hooks/useListParams';
import { LegoSetApiSearchFields } from '@services/legoSetService/legoSetService';
import { LEGO_SET_FILTER_FIELDS, type LegoSetFilterField } from '../legoSetListUtils';

// The set list's search, filters and sort in the URL: reading them, and changing one (which goes back to page 1).
export function useLegoSetListParams() {
  const { getParam, setParams, clearParams } = useListParams();
  const query = getParam(LegoSetApiSearchFields.QUERY) ?? '';
  const filterValues = Object.fromEntries(LEGO_SET_FILTER_FIELDS.map((field) => [field, getParam(field)])) as Record<
    LegoSetFilterField,
    string | undefined
  >;
  const isFiltered = query.length > 0 || LEGO_SET_FILTER_FIELDS.some((field) => filterValues[field] !== undefined);

  const setQuery = (value: string) => setParams({ [LegoSetApiSearchFields.QUERY]: value }, { isTyping: true });

  const setFilter = (field: LegoSetFilterField, value: string | undefined) => setParams({ [field]: value });

  const setSort = ({ field, direction }: SortOption) =>
    setParams({ [ApiUrlParamsUtil.sorting_fields]: field, [ApiUrlParamsUtil.sortingDirection]: direction });

  const clearFilters = () => clearParams([LegoSetApiSearchFields.QUERY, ...LEGO_SET_FILTER_FIELDS]);

  return { query, filterValues, isFiltered, setQuery, setFilter, setSort, clearFilters };
}
