import { ApiUrlParamsUtil, DEFAULT_FIRST_PAGE, SortingDirectionUtil } from '@app-types/utility';
import type { SortField, SortOption } from '@components/SortSelect';
import {
  DEFAULT_GAME_SORT_DIRECTION,
  DEFAULT_GAME_SORT_FIELD,
  GameApiSearchFields,
  GameApiSortingFields,
  type GetGamesFields,
} from '@services/gameService/gameService';
import { BEST_MATCH_SORT_FIELD, categorySortField, readEntryListSort } from '@utils/entryListUtils';
import { readSearchFields } from '@utils/listParamsUtils';
import { ALPHABETICAL_LABELS, DATE_LABELS } from '@utils/sortUtils';
import { GAME_PAGE_SIZE } from '@utils/gameUtils';

const SORT_FIELDS = Object.values(GameApiSortingFields);
const SEARCH_FIELDS = Object.values(GameApiSearchFields);

// The filters a game list narrows by, each one value from a dropdown (an id, or a format). The tag and
// images filters every section shares come after them (EntryPresenceFilters).
export const GAME_FILTER_FIELDS = [
  GameApiSearchFields.CATEGORY_ID,
  GameApiSearchFields.COLLECTION_ID,
  GameApiSearchFields.PLATFORM_ID,
  GameApiSearchFields.FORMAT,
] as const;

export type GameFilterField = (typeof GAME_FILTER_FIELDS)[number];

export const GAME_SORT_FIELDS: SortField[] = [
  BEST_MATCH_SORT_FIELD,
  {
    field: GameApiSortingFields.NAME,
    label: 'Name',
    defaultDirection: SortingDirectionUtil.ASC,
    directionLabels: ALPHABETICAL_LABELS,
  },
  {
    field: GameApiSortingFields.CREATION_DATE,
    label: 'Date added',
    defaultDirection: SortingDirectionUtil.DESC,
    directionLabels: DATE_LABELS,
  },
  categorySortField('Genre'),
  {
    field: GameApiSortingFields.YEAR,
    label: 'Year',
    defaultDirection: SortingDirectionUtil.DESC,
    directionLabels: DATE_LABELS,
  },
];

type GameListState = {
  fields: GetGamesFields;
  sort: SortOption;
  page: number;
  pageSize: number;
};

const SORT_DEFAULTS = {
  search: { field: GameApiSortingFields.RELEVANCE, direction: SortingDirectionUtil.ASC },
  browse: { field: DEFAULT_GAME_SORT_FIELD, direction: DEFAULT_GAME_SORT_DIRECTION },
};

// The game list's state from the URL: search, filters, sort and page.
export function readGameListState(searchParams: URLSearchParams): GameListState {
  const sort = readEntryListSort(searchParams, SORT_FIELDS, SORT_DEFAULTS);
  const page = searchParams.get(ApiUrlParamsUtil.page) ?? DEFAULT_FIRST_PAGE;

  return {
    fields: {
      pagination: { page, size: GAME_PAGE_SIZE },
      sortingField: sort.field,
      direction: sort.direction,
      ...readSearchFields(searchParams, SEARCH_FIELDS),
    },
    sort,
    page: Number(page),
    pageSize: Number(GAME_PAGE_SIZE),
  };
}
