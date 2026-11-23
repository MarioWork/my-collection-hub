import { ApiUrlParamsUtil } from '@app-types/utility';
import type { SortOption } from '@components/SortSelect';
import { useListParams } from '@hooks/useListParams';
import { BookApiSearchFields } from '@services/bookService/bookService';
import { BOOK_FILTER_FIELDS } from '../bookListUtils';

type BookFilterField = (typeof BOOK_FILTER_FIELDS)[number];

// The book list's search, filters and sort in the URL: reading them, and changing one (which goes back to page 1).
export function useBookListParams() {
  const { getParam, setParams, clearParams } = useListParams();
  const query = getParam(BookApiSearchFields.QUERY) ?? '';
  const filterValues = Object.fromEntries(BOOK_FILTER_FIELDS.map((field) => [field, getParam(field)])) as Record<
    BookFilterField,
    string | undefined
  >;
  const isFiltered = query.length > 0 || BOOK_FILTER_FIELDS.some((field) => filterValues[field] !== undefined);

  const setQuery = (value: string) => setParams({ [BookApiSearchFields.QUERY]: value }, { isTyping: true });

  const setFilter = (field: BookFilterField, value: string | undefined) => setParams({ [field]: value });

  const setSort = ({ field, direction }: SortOption) =>
    setParams({ [ApiUrlParamsUtil.sorting_fields]: field, [ApiUrlParamsUtil.sortingDirection]: direction });

  const clearFilters = () => clearParams([BookApiSearchFields.QUERY, ...BOOK_FILTER_FIELDS]);

  return { query, filterValues, isFiltered, setQuery, setFilter, setSort, clearFilters };
}
