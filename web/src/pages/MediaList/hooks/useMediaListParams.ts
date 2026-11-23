import { ApiUrlParamsUtil } from '@app-types/utility';
import type { SortOption } from '@components/SortSelect';
import { useListParams } from '@hooks/useListParams';
import { MediaApiSearchFields } from '@services/mediaService/mediaService';
import { MEDIA_FILTER_FIELDS } from '../mediaListUtils';

type MediaFilterField = (typeof MEDIA_FILTER_FIELDS)[number];

// The title list's search, filters and sort in the URL: reading them, and changing one (which goes back to page 1).
export function useMediaListParams() {
  const { getParam, setParams, clearParams } = useListParams();
  const query = getParam(MediaApiSearchFields.QUERY) ?? '';
  const filterValues = Object.fromEntries(MEDIA_FILTER_FIELDS.map((field) => [field, getParam(field)])) as Record<
    MediaFilterField,
    string | undefined
  >;
  const isFiltered = query.length > 0 || MEDIA_FILTER_FIELDS.some((field) => filterValues[field] !== undefined);

  const setQuery = (value: string) => setParams({ [MediaApiSearchFields.QUERY]: value }, { isTyping: true });

  const setFilter = (field: MediaFilterField, value: string | undefined) => setParams({ [field]: value });

  const setSort = ({ field, direction }: SortOption) =>
    setParams({ [ApiUrlParamsUtil.sorting_fields]: field, [ApiUrlParamsUtil.sortingDirection]: direction });

  const clearFilters = () => clearParams([MediaApiSearchFields.QUERY, ...MEDIA_FILTER_FIELDS]);

  return { query, filterValues, isFiltered, setQuery, setFilter, setSort, clearFilters };
}
