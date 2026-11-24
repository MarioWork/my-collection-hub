import { ApiUrlParamsUtil, DEFAULT_FIRST_PAGE, SortingDirectionUtil } from '@app-types/utility';
import type { SortField, SortOption } from '@components/SortSelect';
import {
  DEFAULT_MEDIA_SORT_DIRECTION,
  DEFAULT_MEDIA_SORT_FIELD,
  MediaApiSearchFields,
  MediaApiSortingFields,
  type GetMediaTitlesFields,
} from '@services/mediaService/mediaService';
import { BEST_MATCH_SORT_FIELD, categorySortField, readEntryListSort } from '@utils/entryListUtils';
import { readSearchFields } from '@utils/listParamsUtils';
import { ALPHABETICAL_LABELS, DATE_LABELS } from '@utils/sortUtils';
import { MEDIA_PAGE_SIZE } from '@utils/mediaUtils';

const SORT_FIELDS = Object.values(MediaApiSortingFields);
const SEARCH_FIELDS = Object.values(MediaApiSearchFields);

// The filters a title list narrows by, each one value from a dropdown (an id, or a type or format). The tag and
// images filters every section shares come after them (EntryPresenceFilters).
export const MEDIA_FILTER_FIELDS = [
  MediaApiSearchFields.CATEGORY_ID,
  MediaApiSearchFields.COLLECTION_ID,
  MediaApiSearchFields.TYPE,
  MediaApiSearchFields.FORMAT,
  MediaApiSearchFields.PLATFORM_ID,
] as const;

export type MediaFilterField = (typeof MEDIA_FILTER_FIELDS)[number];

export const MEDIA_SORT_FIELDS: SortField[] = [
  BEST_MATCH_SORT_FIELD,
  {
    field: MediaApiSortingFields.NAME,
    label: 'Name',
    defaultDirection: SortingDirectionUtil.ASC,
    directionLabels: ALPHABETICAL_LABELS,
  },
  {
    field: MediaApiSortingFields.CREATION_DATE,
    label: 'Date added',
    defaultDirection: SortingDirectionUtil.DESC,
    directionLabels: DATE_LABELS,
  },
  categorySortField('Category'),
  {
    field: MediaApiSortingFields.YEAR,
    label: 'Year',
    defaultDirection: SortingDirectionUtil.DESC,
    directionLabels: DATE_LABELS,
  },
];

type MediaListState = {
  fields: GetMediaTitlesFields;
  sort: SortOption;
  page: number;
  pageSize: number;
};

const SORT_DEFAULTS = {
  search: { field: MediaApiSortingFields.RELEVANCE, direction: SortingDirectionUtil.ASC },
  browse: { field: DEFAULT_MEDIA_SORT_FIELD, direction: DEFAULT_MEDIA_SORT_DIRECTION },
};

// The title list's state from the URL: search, filters, sort and page.
export function readMediaListState(searchParams: URLSearchParams): MediaListState {
  const sort = readEntryListSort(searchParams, SORT_FIELDS, SORT_DEFAULTS);
  const page = searchParams.get(ApiUrlParamsUtil.page) ?? DEFAULT_FIRST_PAGE;

  return {
    fields: {
      pagination: { page, size: MEDIA_PAGE_SIZE },
      sortingField: sort.field,
      direction: sort.direction,
      ...readSearchFields(searchParams, SEARCH_FIELDS),
    },
    sort,
    page: Number(page),
    pageSize: Number(MEDIA_PAGE_SIZE),
  };
}
