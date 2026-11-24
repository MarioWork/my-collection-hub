// The title list's filters, as the API applies them before paging: its list and the global search use them.
import { filterEntries, isOneOf, nameOf, type MockEntryFilterFields } from '@mocks/mockEntryFilters';
import { idList, valueList } from '@mocks/mockListUtils';
import { mockStore } from '@mocks/mockStore';
import type { MockMediaTitleRow } from '@mocks/mockStore.type';
import { MediaApiSearchFields } from '@services/mediaService/mediaService';

const SHARED_FILTER_FIELDS: MockEntryFilterFields = {
  query: MediaApiSearchFields.QUERY,
  categoryId: MediaApiSearchFields.CATEGORY_ID,
  collectionId: MediaApiSearchFields.COLLECTION_ID,
  tagId: MediaApiSearchFields.TAG_ID,
  hasTags: MediaApiSearchFields.HAS_TAGS,
  hasImages: MediaApiSearchFields.HAS_IMAGES,
};

// What a search word may hit in a title, besides the shared fields: its platform.
function titleNames(title: MockMediaTitleRow): string[] {
  return [nameOf(mockStore.platforms, title.platformId)];
}

// The filters the API applies before paging: the shared ones, then type, format and platform.
export function filterTitles(params: URLSearchParams): MockMediaTitleRow[] {
  const types = valueList(params.get(MediaApiSearchFields.TYPE));
  const formats = valueList(params.get(MediaApiSearchFields.FORMAT));
  const platformIds = idList(params.get(MediaApiSearchFields.PLATFORM_ID));

  return filterEntries(mockStore.mediaTitles, params, SHARED_FILTER_FIELDS, titleNames)
    .filter((title) => isOneOf(title.type, types))
    .filter((title) => isOneOf(title.format, formats))
    .filter((title) => isOneOf(title.platformId, platformIds));
}
