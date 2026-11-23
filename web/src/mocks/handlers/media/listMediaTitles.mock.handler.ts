import { http, HttpResponse } from 'msw/http';
import { delay } from 'msw/utils/delay';
import { ApiUrlParamsUtil } from '@app-types/utility';
import { MOCK_DELAY } from '@mocks/handlers';
import { filterEntries, nameOf, type MockEntryFilterFields } from '@mocks/mockEntryFilters';
import { idList, orderWithEmptyLast, pageMockList, paginateMockList, valueList } from '@mocks/mockListUtils';
import { toMediaTitleModel } from '@mocks/mockResponses';
import { mockStore } from '@mocks/mockStore';
import type { MockMediaTitleRow } from '@mocks/mockStore.type';
import { MediaApiSearchFields, MediaApiSortingFields } from '@services/mediaService/mediaService';

const SHARED_FILTER_FIELDS: MockEntryFilterFields = {
  query: MediaApiSearchFields.QUERY,
  categoryId: MediaApiSearchFields.CATEGORY_ID,
  collectionId: MediaApiSearchFields.COLLECTION_ID,
  tagId: MediaApiSearchFields.TAG_ID,
};

function isOneOf(value: string | number | null, wanted: (string | number)[] | undefined): boolean {
  return !wanted || (value !== null && wanted.includes(value));
}

// What a search word may hit in a title, besides the shared fields: its platform.
function titleNames(title: MockMediaTitleRow): string[] {
  return [nameOf(mockStore.platforms, title.platformId)];
}

// The filters the API applies before paging: the shared ones, then type, format and platform.
function filterTitles(params: URLSearchParams): MockMediaTitleRow[] {
  const types = valueList(params.get(MediaApiSearchFields.TYPE));
  const formats = valueList(params.get(MediaApiSearchFields.FORMAT));
  const platformIds = idList(params.get(MediaApiSearchFields.PLATFORM_ID));

  return filterEntries(mockStore.mediaTitles, params, SHARED_FILTER_FIELDS, titleNames)
    .filter((title) => isOneOf(title.type, types))
    .filter((title) => isOneOf(title.format, formats))
    .filter((title) => isOneOf(title.platformId, platformIds));
}

export default (baseUrl: string) => [
  http.get(`${baseUrl}/media`, async ({ request }) => {
    await delay(MOCK_DELAY);

    const params = new URL(request.url).searchParams;
    const titles = filterTitles(params).map(toMediaTitleModel);
    const isYearSort = params.get(ApiUrlParamsUtil.sorting_fields) === MediaApiSortingFields.YEAR;

    // Titles with no year go last in both directions, as the API orders them.
    if (isYearSort)
      return HttpResponse.json(
        pageMockList(
          params,
          orderWithEmptyLast(titles, (title) => title.year, params),
        ),
      );

    return HttpResponse.json(
      paginateMockList(request, titles, {
        sorts: {
          [MediaApiSortingFields.NAME]: (title) => title.name,
          [MediaApiSortingFields.CREATION_DATE]: (title) => title.createdAt,
        },
      }),
    );
  }),
];
