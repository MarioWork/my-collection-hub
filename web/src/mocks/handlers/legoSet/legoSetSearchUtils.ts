// The set list's filters, as the API applies them before paging: its list and the global search use them.
import { filterEntries, type MockEntryFilterFields } from '@mocks/mockEntryFilters';
import { mockStore } from '@mocks/mockStore';
import type { MockLegoSetRow } from '@mocks/mockStore.type';
import { LegoSetApiSearchFields } from '@services/legoSetService/legoSetService';

const SHARED_FILTER_FIELDS: MockEntryFilterFields = {
  query: LegoSetApiSearchFields.QUERY,
  categoryId: LegoSetApiSearchFields.CATEGORY_ID,
  collectionId: LegoSetApiSearchFields.COLLECTION_ID,
  tagId: LegoSetApiSearchFields.TAG_ID,
  hasTags: LegoSetApiSearchFields.HAS_TAGS,
  hasImages: LegoSetApiSearchFields.HAS_IMAGES,
};

// What a search word may hit in a set, besides the shared fields: its set number.
function legoSetNames(legoSet: MockLegoSetRow): string[] {
  return legoSet.setNumber ? [legoSet.setNumber] : [];
}

// The filters the API applies before paging: the shared ones (a set adds no filter of its own).
export function filterLegoSets(params: URLSearchParams): MockLegoSetRow[] {
  return filterEntries(mockStore.legoSets, params, SHARED_FILTER_FIELDS, legoSetNames);
}
