// The title list's filters, as the API applies them before paging: its list and the global search use them.
import { filterEntries, isOneOf, type MockEntryFilterFields } from '@mocks/mockEntryFilters';
import { valueList } from '@mocks/mockListUtils';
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

// A title has no searchable field of its own: a search word hits the shared fields only.
function titleNames(): string[] {
  return [];
}

// The filters the API applies before paging: the shared ones, then type and format.
export function filterTitles(params: URLSearchParams): MockMediaTitleRow[] {
  const types = valueList(params.get(MediaApiSearchFields.TYPE));
  const formats = valueList(params.get(MediaApiSearchFields.FORMAT));

  return filterEntries(mockStore.mediaTitles, params, SHARED_FILTER_FIELDS, titleNames)
    .filter((title) => isOneOf(title.type, types))
    .filter((title) => isOneOf(title.format, formats));
}
