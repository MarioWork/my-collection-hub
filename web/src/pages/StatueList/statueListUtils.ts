import { ApiUrlParamsUtil, DEFAULT_FIRST_PAGE, SortingDirectionUtil } from '@app-types/utility';
import type { SortField, SortOption } from '@components/SortSelect';
import {
  DEFAULT_STATUE_SORT_DIRECTION,
  DEFAULT_STATUE_SORT_FIELD,
  StatueApiSearchFields,
  StatueApiSortingFields,
  type GetStatuesFields,
} from '@services/statueService/statueService';
import { BEST_MATCH_SORT_FIELD, categorySortField, readEntryListSort } from '@utils/entryListUtils';
import { readSearchFields } from '@utils/listParamsUtils';
import { ALPHABETICAL_LABELS, DATE_LABELS } from '@utils/sortUtils';
import { STATUE_PAGE_SIZE } from '@utils/statueUtils';

const SORT_FIELDS = Object.values(StatueApiSortingFields);
const SEARCH_FIELDS = Object.values(StatueApiSearchFields);

// The filters a statue list narrows by, each one id from a dropdown. The tag and images filters every section shares
// come after them (EntryPresenceFilters).
export const STATUE_FILTER_FIELDS = [
  StatueApiSearchFields.CATEGORY_ID,
  StatueApiSearchFields.COLLECTION_ID,
  StatueApiSearchFields.MAKER_ID,
  StatueApiSearchFields.SCALE_ID,
] as const;

export type StatueFilterField = (typeof STATUE_FILTER_FIELDS)[number];

export const STATUE_SORT_FIELDS: SortField[] = [
  BEST_MATCH_SORT_FIELD,
  {
    field: StatueApiSortingFields.NAME,
    label: 'Name',
    defaultDirection: SortingDirectionUtil.ASC,
    directionLabels: ALPHABETICAL_LABELS,
  },
  {
    field: StatueApiSortingFields.CREATION_DATE,
    label: 'Date added',
    defaultDirection: SortingDirectionUtil.DESC,
    directionLabels: DATE_LABELS,
  },
  categorySortField('Category'),
];

type StatueListState = {
  fields: GetStatuesFields;
  sort: SortOption;
  page: number;
  pageSize: number;
};

const SORT_DEFAULTS = {
  search: { field: StatueApiSortingFields.RELEVANCE, direction: SortingDirectionUtil.ASC },
  browse: { field: DEFAULT_STATUE_SORT_FIELD, direction: DEFAULT_STATUE_SORT_DIRECTION },
};

// The statue list's state from the URL: search, filters, sort and page.
export function readStatueListState(searchParams: URLSearchParams): StatueListState {
  const sort = readEntryListSort(searchParams, SORT_FIELDS, SORT_DEFAULTS);
  const page = searchParams.get(ApiUrlParamsUtil.page) ?? DEFAULT_FIRST_PAGE;

  return {
    fields: {
      pagination: { page, size: STATUE_PAGE_SIZE },
      sortingField: sort.field,
      direction: sort.direction,
      ...readSearchFields(searchParams, SEARCH_FIELDS),
    },
    sort,
    page: Number(page),
    pageSize: Number(STATUE_PAGE_SIZE),
  };
}
