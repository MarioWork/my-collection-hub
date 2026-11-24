import { ApiUrlParamsUtil, DEFAULT_FIRST_PAGE, SortingDirectionUtil } from '@app-types/utility';
import type { SortField, SortOption } from '@components/SortSelect';
import {
  DEFAULT_BOOK_SORT_DIRECTION,
  DEFAULT_BOOK_SORT_FIELD,
  BookApiSearchFields,
  BookApiSortingFields,
  type GetBooksFields,
} from '@services/bookService/bookService';
import { BEST_MATCH_SORT_FIELD, categorySortField, readEntryListSort } from '@utils/entryListUtils';
import { readSearchFields } from '@utils/listParamsUtils';
import { ALPHABETICAL_LABELS, DATE_LABELS } from '@utils/sortUtils';
import { BOOK_PAGE_SIZE } from '@utils/bookUtils';

const SORT_FIELDS = Object.values(BookApiSortingFields);
const SEARCH_FIELDS = Object.values(BookApiSearchFields);

// The filters a book list narrows by, each one value from a dropdown (an id, or a format). The tag and images
// filters every section shares come after them (EntryPresenceFilters).
export const BOOK_FILTER_FIELDS = [
  BookApiSearchFields.CATEGORY_ID,
  BookApiSearchFields.COLLECTION_ID,
  BookApiSearchFields.AUTHOR_ID,
  BookApiSearchFields.SERIES_ID,
  BookApiSearchFields.FORMAT,
] as const;

export type BookFilterField = (typeof BOOK_FILTER_FIELDS)[number];

export const BOOK_SORT_FIELDS: SortField[] = [
  BEST_MATCH_SORT_FIELD,
  {
    field: BookApiSortingFields.NAME,
    label: 'Name',
    defaultDirection: SortingDirectionUtil.ASC,
    directionLabels: ALPHABETICAL_LABELS,
  },
  {
    field: BookApiSortingFields.CREATION_DATE,
    label: 'Date added',
    defaultDirection: SortingDirectionUtil.DESC,
    directionLabels: DATE_LABELS,
  },
  categorySortField('Category'),
];

type BookListState = {
  fields: GetBooksFields;
  sort: SortOption;
  page: number;
  pageSize: number;
};

const SORT_DEFAULTS = {
  search: { field: BookApiSortingFields.RELEVANCE, direction: SortingDirectionUtil.ASC },
  browse: { field: DEFAULT_BOOK_SORT_FIELD, direction: DEFAULT_BOOK_SORT_DIRECTION },
};

// The book list's state from the URL: search, filters, sort and page.
export function readBookListState(searchParams: URLSearchParams): BookListState {
  const sort = readEntryListSort(searchParams, SORT_FIELDS, SORT_DEFAULTS);
  const page = searchParams.get(ApiUrlParamsUtil.page) ?? DEFAULT_FIRST_PAGE;

  return {
    fields: {
      pagination: { page, size: BOOK_PAGE_SIZE },
      sortingField: sort.field,
      direction: sort.direction,
      ...readSearchFields(searchParams, SEARCH_FIELDS),
    },
    sort,
    page: Number(page),
    pageSize: Number(BOOK_PAGE_SIZE),
  };
}
