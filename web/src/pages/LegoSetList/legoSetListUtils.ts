import { ApiUrlParamsUtil, DEFAULT_FIRST_PAGE, SortingDirectionUtil } from '@app-types/utility';
import type { SortField, SortOption } from '@components/SortSelect';
import {
  DEFAULT_LEGO_SET_SORT_DIRECTION,
  DEFAULT_LEGO_SET_SORT_FIELD,
  LegoSetApiSearchFields,
  LegoSetApiSortingFields,
  type GetLegoSetsFields,
} from '@services/legoSetService/legoSetService';
import { LEGO_SET_PAGE_SIZE } from '@utils/legoSetUtils';
import { readSearchFields, readSortDirection, readSortField } from '@utils/listParamsUtils';
import { ALPHABETICAL_LABELS, DATE_LABELS, NUMERIC_LABELS } from '@utils/sortUtils';

const SORT_FIELDS = Object.values(LegoSetApiSortingFields);
const SEARCH_FIELDS = Object.values(LegoSetApiSearchFields);

// The filters a set list narrows by, each one id from a dropdown.
export const LEGO_SET_FILTER_FIELDS = [
  LegoSetApiSearchFields.CATEGORY_ID,
  LegoSetApiSearchFields.COLLECTION_ID,
  LegoSetApiSearchFields.TAG_ID,
] as const;

export type LegoSetFilterField = (typeof LEGO_SET_FILTER_FIELDS)[number];

export const LEGO_SET_SORT_FIELDS: SortField[] = [
  {
    field: LegoSetApiSortingFields.NAME,
    label: 'Name',
    defaultDirection: SortingDirectionUtil.ASC,
    directionLabels: ALPHABETICAL_LABELS,
  },
  {
    field: LegoSetApiSortingFields.CREATION_DATE,
    label: 'Date added',
    defaultDirection: SortingDirectionUtil.DESC,
    directionLabels: DATE_LABELS,
  },
  {
    field: LegoSetApiSortingFields.SET_NUMBER,
    label: 'Set number',
    defaultDirection: SortingDirectionUtil.ASC,
    directionLabels: NUMERIC_LABELS,
  },
  {
    field: LegoSetApiSortingFields.YEAR,
    label: 'Year',
    defaultDirection: SortingDirectionUtil.DESC,
    directionLabels: DATE_LABELS,
  },
];

type LegoSetListState = {
  fields: GetLegoSetsFields;
  sort: SortOption;
  page: number;
  pageSize: number;
};

// The set list's state from the URL: search, filters, sort and page.
export function readLegoSetListState(searchParams: URLSearchParams): LegoSetListState {
  const sortParam = searchParams.get(ApiUrlParamsUtil.sorting_fields) ?? '';
  const directionParam = searchParams.get(ApiUrlParamsUtil.sortingDirection) ?? '';
  const sortingField = readSortField(sortParam, SORT_FIELDS) ?? DEFAULT_LEGO_SET_SORT_FIELD;
  const direction = readSortDirection(directionParam) ?? DEFAULT_LEGO_SET_SORT_DIRECTION;
  const page = searchParams.get(ApiUrlParamsUtil.page) ?? DEFAULT_FIRST_PAGE;

  return {
    fields: {
      pagination: { page, size: LEGO_SET_PAGE_SIZE },
      sortingField,
      direction,
      ...readSearchFields(searchParams, SEARCH_FIELDS),
    },
    sort: { field: sortingField, direction },
    page: Number(page),
    pageSize: Number(LEGO_SET_PAGE_SIZE),
  };
}
