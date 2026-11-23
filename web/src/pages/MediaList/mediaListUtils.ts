import { ApiUrlParamsUtil, DEFAULT_FIRST_PAGE, SortingDirectionUtil } from '@app-types/utility';
import type { SortField, SortOption } from '@components/SortSelect';
import {
  DEFAULT_MEDIA_SORT_DIRECTION,
  DEFAULT_MEDIA_SORT_FIELD,
  MediaApiSearchFields,
  MediaApiSortingFields,
  type GetMediaTitlesFields,
} from '@services/mediaService/mediaService';
import { readSearchFields, readSortDirection, readSortField } from '@utils/listParamsUtils';
import { ALPHABETICAL_LABELS, DATE_LABELS } from '@utils/sortUtils';
import { MEDIA_PAGE_SIZE } from '@utils/mediaUtils';

const SORT_FIELDS = Object.values(MediaApiSortingFields);
const SEARCH_FIELDS = Object.values(MediaApiSearchFields);

// The filters a title list narrows by, each one value from a dropdown (an id, or a type or format).
export const MEDIA_FILTER_FIELDS = [
  MediaApiSearchFields.CATEGORY_ID,
  MediaApiSearchFields.COLLECTION_ID,
  MediaApiSearchFields.TAG_ID,
  MediaApiSearchFields.TYPE,
  MediaApiSearchFields.FORMAT,
  MediaApiSearchFields.PLATFORM_ID,
] as const;

export type MediaFilterField = (typeof MEDIA_FILTER_FIELDS)[number];

export const MEDIA_SORT_FIELDS: SortField[] = [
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

// The title list's state from the URL: search, filters, sort and page.
export function readMediaListState(searchParams: URLSearchParams): MediaListState {
  const sortParam = searchParams.get(ApiUrlParamsUtil.sorting_fields) ?? '';
  const directionParam = searchParams.get(ApiUrlParamsUtil.sortingDirection) ?? '';
  const sortingField = readSortField(sortParam, SORT_FIELDS) ?? DEFAULT_MEDIA_SORT_FIELD;
  const direction = readSortDirection(directionParam) ?? DEFAULT_MEDIA_SORT_DIRECTION;
  const page = searchParams.get(ApiUrlParamsUtil.page) ?? DEFAULT_FIRST_PAGE;

  return {
    fields: {
      pagination: { page, size: MEDIA_PAGE_SIZE },
      sortingField,
      direction,
      ...readSearchFields(searchParams, SEARCH_FIELDS),
    },
    sort: { field: sortingField, direction },
    page: Number(page),
    pageSize: Number(MEDIA_PAGE_SIZE),
  };
}
