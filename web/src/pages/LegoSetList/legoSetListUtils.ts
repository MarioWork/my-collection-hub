import { ApiUrlParamsUtil, DEFAULT_FIRST_PAGE, SortingDirectionUtil } from '@app-types/utility';
import type { SortField, SortOption } from '@components/SortSelect';
import {
  DEFAULT_LEGO_SET_SORT_DIRECTION,
  DEFAULT_LEGO_SET_SORT_FIELD,
  LegoSetApiSearchFields,
  LegoSetApiSortingFields,
  type GetLegoSetsFields,
} from '@services/legoSetService/legoSetService';
import { BEST_MATCH_SORT_FIELD, categorySortField, readEntryListSort } from '@utils/entryListUtils';
import { LEGO_SET_PAGE_SIZE } from '@utils/legoSetUtils';
import { readSearchFields } from '@utils/listParamsUtils';
import { ALPHABETICAL_LABELS, DATE_LABELS, NUMERIC_LABELS } from '@utils/sortUtils';

const SORT_FIELDS = Object.values(LegoSetApiSortingFields);
const SEARCH_FIELDS = Object.values(LegoSetApiSearchFields);

// The filters a set list narrows by, each one id from a dropdown. The tag and images filters every section shares
// come after them (EntryPresenceFilters).
export const LEGO_SET_FILTER_FIELDS = [
  LegoSetApiSearchFields.CATEGORY_ID,
  LegoSetApiSearchFields.COLLECTION_ID,
] as const;

export type LegoSetFilterField = (typeof LEGO_SET_FILTER_FIELDS)[number];

export const LEGO_SET_SORT_FIELDS: SortField[] = [
  BEST_MATCH_SORT_FIELD,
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
  // A Lego set's category is its theme.
  categorySortField('Theme'),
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

const SORT_DEFAULTS = {
  search: { field: LegoSetApiSortingFields.RELEVANCE, direction: SortingDirectionUtil.ASC },
  browse: { field: DEFAULT_LEGO_SET_SORT_FIELD, direction: DEFAULT_LEGO_SET_SORT_DIRECTION },
};

// The set list's state from the URL: search, filters, sort and page.
export function readLegoSetListState(searchParams: URLSearchParams): LegoSetListState {
  const sort = readEntryListSort(searchParams, SORT_FIELDS, SORT_DEFAULTS);
  const page = searchParams.get(ApiUrlParamsUtil.page) ?? DEFAULT_FIRST_PAGE;

  return {
    fields: {
      pagination: { page, size: LEGO_SET_PAGE_SIZE },
      sortingField: sort.field,
      direction: sort.direction,
      ...readSearchFields(searchParams, SEARCH_FIELDS),
    },
    sort,
    page: Number(page),
    pageSize: Number(LEGO_SET_PAGE_SIZE),
  };
}
