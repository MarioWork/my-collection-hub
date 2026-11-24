// The statue list's filters, as the API applies them before paging: its list and the global search use them.
import { filterEntries, isOneOf, nameOf, type MockEntryFilterFields } from '@mocks/mockEntryFilters';
import { idList } from '@mocks/mockListUtils';
import { mockStore } from '@mocks/mockStore';
import type { MockStatueRow } from '@mocks/mockStore.type';
import { StatueApiSearchFields } from '@services/statueService/statueService';

const SHARED_FILTER_FIELDS: MockEntryFilterFields = {
  query: StatueApiSearchFields.QUERY,
  categoryId: StatueApiSearchFields.CATEGORY_ID,
  collectionId: StatueApiSearchFields.COLLECTION_ID,
  tagId: StatueApiSearchFields.TAG_ID,
  hasTags: StatueApiSearchFields.HAS_TAGS,
  hasImages: StatueApiSearchFields.HAS_IMAGES,
};

// What a search word may hit in a statue, besides the shared fields: its maker and scale.
function statueNames(statue: MockStatueRow): string[] {
  return [nameOf(mockStore.makers, statue.makerId), nameOf(mockStore.scales, statue.scaleId)];
}

// The filters the API applies before paging: the shared ones, then the maker and scale id lists.
export function filterStatues(params: URLSearchParams): MockStatueRow[] {
  const makerIds = idList(params.get(StatueApiSearchFields.MAKER_ID));
  const scaleIds = idList(params.get(StatueApiSearchFields.SCALE_ID));

  return filterEntries(mockStore.statues, params, SHARED_FILTER_FIELDS, statueNames)
    .filter((statue) => isOneOf(statue.makerId, makerIds))
    .filter((statue) => isOneOf(statue.scaleId, scaleIds));
}
