import { ApiUrlParamsUtil, DEFAULT_FIRST_PAGE, SortingDirectionUtil } from '@app-types/utility';
import type { SortField, SortOption } from '@components/SortSelect';
import {
  DEFAULT_BOOK_SORT_DIRECTION,
  DEFAULT_BOOK_SORT_FIELD,
  BookApiSearchFields,
  BookApiSortingFields,
  type GetBooksFields,
} from '@services/bookService/bookService';
import { readSearchFields, readSortDirection, readSortField } from '@utils/listParamsUtils';
import { ALPHABETICAL_LABELS, DATE_LABELS } from '@utils/sortUtils';
import { BOOK_PAGE_SIZE } from '@utils/bookUtils';

const SORT_FIELDS = Object.values(BookApiSortingFields);
const SEARCH_FIELDS = Object.values(BookApiSearchFields);

// The filters a book list narrows by, each one value from a dropdown (an id, or a format).
export const BOOK_FILTER_FIELDS = [
  BookApiSearchFields.CATEGORY_ID,
  BookApiSearchFields.COLLECTION_ID,
  BookApiSearchFields.TAG_ID,
  BookApiSearchFields.AUTHOR_ID,
  BookApiSearchFields.SERIES_ID,
  BookApiSearchFields.FORMAT,
] as const;

export type BookFilterField = (typeof BOOK_FILTER_FIELDS)[number];

export const BOOK_SORT_FIELDS: SortField[] = [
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
];

type BookListState = {
  fields: GetBooksFields;
  sort: SortOption;
  page: number;
  pageSize: number;
};

// The book list's state from the URL: search, filters, sort and page.
export function readBookListState(searchParams: URLSearchParams): BookListState {
  const sortParam = searchParams.get(ApiUrlParamsUtil.sorting_fields) ?? '';
  const directionParam = searchParams.get(ApiUrlParamsUtil.sortingDirection) ?? '';
  const sortingField = readSortField(sortParam, SORT_FIELDS) ?? DEFAULT_BOOK_SORT_FIELD;
  const direction = readSortDirection(directionParam) ?? DEFAULT_BOOK_SORT_DIRECTION;
  const page = searchParams.get(ApiUrlParamsUtil.page) ?? DEFAULT_FIRST_PAGE;

  return {
    fields: {
      pagination: { page, size: BOOK_PAGE_SIZE },
      sortingField,
      direction,
      ...readSearchFields(searchParams, SEARCH_FIELDS),
    },
    sort: { field: sortingField, direction },
    page: Number(page),
    pageSize: Number(BOOK_PAGE_SIZE),
  };
}
