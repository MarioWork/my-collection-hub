import { http, HttpResponse } from 'msw/http';
import { delay } from 'msw/utils/delay';
import type { StatueApiModel } from '@app-types/models';
import { MOCK_DELAY } from '@mocks/handlers';
import { orderBySharedSort } from '@mocks/mockEntryFilters';
import { pageMockList, paginateMockList } from '@mocks/mockListUtils';
import { toStatueModel } from '@mocks/mockResponses';
import { StatueApiSearchFields, StatueApiSortingFields } from '@services/statueService/statueService';
import { filterStatues } from './statueSearchUtils';

export default (baseUrl: string) => [
  http.get(`${baseUrl}/statues`, async ({ request }) => {
    await delay(MOCK_DELAY);

    const params = new URL(request.url).searchParams;
    const statues: StatueApiModel[] = filterStatues(params).map(toStatueModel);
    const sharedOrder = orderBySharedSort(statues, params, params.get(StatueApiSearchFields.QUERY) ?? '');

    if (sharedOrder) return HttpResponse.json(pageMockList(params, sharedOrder));

    return HttpResponse.json(
      paginateMockList(request, statues, {
        sorts: {
          [StatueApiSortingFields.NAME]: (statue) => statue.name,
          [StatueApiSortingFields.CREATION_DATE]: (statue) => statue.createdAt,
        },
      }),
    );
  }),
];
