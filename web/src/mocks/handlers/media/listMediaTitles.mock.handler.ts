import { http, HttpResponse } from 'msw/http';
import { delay } from 'msw/utils/delay';
import { ApiUrlParamsUtil } from '@app-types/utility';
import { MOCK_DELAY } from '@mocks/handlers';
import { orderBySharedSort } from '@mocks/mockEntryFilters';
import { orderWithEmptyLast, pageMockList, paginateMockList } from '@mocks/mockListUtils';
import { toMediaTitleModel } from '@mocks/mockResponses';
import { MediaApiSearchFields, MediaApiSortingFields } from '@services/mediaService/mediaService';
import { filterTitles } from './mediaSearchUtils';

export default (baseUrl: string) => [
  http.get(`${baseUrl}/media`, async ({ request }) => {
    await delay(MOCK_DELAY);

    const params = new URL(request.url).searchParams;
    const titles = filterTitles(params).map(toMediaTitleModel);
    const isYearSort = params.get(ApiUrlParamsUtil.sorting_fields) === MediaApiSortingFields.YEAR;
    const sharedOrder = orderBySharedSort(titles, params, params.get(MediaApiSearchFields.QUERY) ?? '');

    if (sharedOrder) return HttpResponse.json(pageMockList(params, sharedOrder));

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
