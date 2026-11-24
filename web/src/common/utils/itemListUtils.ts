import { ApiUrlParamsUtil, DEFAULT_FIRST_PAGE, SectionUtil, SortingDirectionUtil } from '@app-types/utility';
import type { SortField, SortOption } from '@components/SortSelect';
import { readSearchFields, readSortDirection, readSortField } from '@utils/listParamsUtils';
import { DATE_LABELS, ALPHABETICAL_LABELS, NUMERIC_LABELS } from '@utils/sortUtils';
import {
  DEFAULT_ITEM_SORT_DIRECTION,
  DEFAULT_ITEM_SORT_FIELD,
  ItemApiSearchFields,
  ItemApiSortingFields,
  type GetItemsFields,
} from '@services/collectionItemService/collectionItemService';

const ITEM_PAGE_SIZE = '60';

const SORT_FIELDS = Object.values(ItemApiSortingFields);

// Only a funko has a number, so only a Funko collection sorts by it (the API refuses it elsewhere).
const FUNKO_ONLY_SORT_FIELDS: string[] = [ItemApiSortingFields.NUMBER];
const SEARCH_FIELDS = Object.values(ItemApiSearchFields);

const ITEM_SORT_FIELDS: SortField[] = [
  {
    field: ItemApiSortingFields.CREATION_DATE,
    label: 'Date added',
    defaultDirection: SortingDirectionUtil.DESC,
    directionLabels: DATE_LABELS,
  },
  {
    field: ItemApiSortingFields.NAME,
    label: 'Name',
    defaultDirection: SortingDirectionUtil.ASC,
    directionLabels: ALPHABETICAL_LABELS,
  },
  {
    field: ItemApiSortingFields.NUMBER,
    label: 'Number',
    defaultDirection: SortingDirectionUtil.ASC,
    directionLabels: NUMERIC_LABELS,
  },
  {
    field: ItemApiSortingFields.PURCHASE_DATE,
    label: 'Date bought',
    defaultDirection: SortingDirectionUtil.DESC,
    directionLabels: DATE_LABELS,
  },
  {
    field: ItemApiSortingFields.PURCHASE_PRICE,
    label: 'Price',
    defaultDirection: SortingDirectionUtil.DESC,
    directionLabels: NUMERIC_LABELS,
  },
];

// The sorts a collection of that section offers.
export function itemSortFields(section: SectionUtil): SortField[] {
  return ITEM_SORT_FIELDS.filter(({ field }) => isSortOffered(section, field));
}

// The sort fields a collection of that section understands.
function sortFieldsOf(section: SectionUtil): ItemApiSortingFields[] {
  return SORT_FIELDS.filter((field) => isSortOffered(section, field));
}

// Whether a collection of that section sorts by that field.
function isSortOffered(section: SectionUtil, field: string): boolean {
  const isFunko = section === SectionUtil.FUNKO;

  return isFunko || !FUNKO_ONLY_SORT_FIELDS.includes(field);
}

export type ItemListState = {
  fields: GetItemsFields;
  sort: SortOption;
  page: number;
  pageSize: number;
};

// A collection's items list state from the URL; a sort its section does not offer falls back to the default.
export function readItemListState(searchParams: URLSearchParams, section: SectionUtil): ItemListState {
  const sortParam = searchParams.get(ApiUrlParamsUtil.sorting_fields) ?? '';
  const directionParam = searchParams.get(ApiUrlParamsUtil.sortingDirection) ?? '';
  const sortingField = readSortField(sortParam, sortFieldsOf(section)) ?? DEFAULT_ITEM_SORT_FIELD;
  const direction = readSortDirection(directionParam) ?? DEFAULT_ITEM_SORT_DIRECTION;
  const page = searchParams.get(ApiUrlParamsUtil.page) ?? DEFAULT_FIRST_PAGE;
  const searchFields = readSearchFields(searchParams, SEARCH_FIELDS);

  return {
    fields: { pagination: { page, size: ITEM_PAGE_SIZE }, sortingField, direction, ...searchFields },
    sort: { field: sortingField, direction },
    page: Number(page),
    pageSize: Number(ITEM_PAGE_SIZE),
  };
}
