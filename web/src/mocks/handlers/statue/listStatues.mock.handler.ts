import { http, HttpResponse } from 'msw/http';
import { delay } from 'msw/utils/delay';
import type { StatueApiModel } from '@app-types/models';
import { MOCK_DELAY } from '@mocks/handlers';
import { paginateMockList } from '@mocks/mockListUtils';
import { toStatueModel } from '@mocks/mockResponses';
import { StatueApiSortingFields } from '@services/statueService/statueService';
import { filterStatues } from './statueSearchUtils';

export default (baseUrl: string) => [
  http.get(`${baseUrl}/statues`, async ({ request }) => {
    await delay(MOCK_DELAY);

    const statues: StatueApiModel[] = filterStatues(new URL(request.url).searchParams).map(toStatueModel);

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
