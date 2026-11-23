import { http, HttpResponse } from 'msw/http';
import { delay } from 'msw/utils/delay';
import { MOCK_DELAY } from '@mocks/handlers';
import { notFound, toFunkoDetail } from '@mocks/mockResponses';
import { mockStore } from '@mocks/mockStore';

export default (baseUrl: string) => [
  http.get(`${baseUrl}/funkos/:funkoId`, async ({ params }) => {
    await delay(MOCK_DELAY);

    const row = mockStore.funkos.find((funko) => String(funko.id) === params.funkoId);

    return row ? HttpResponse.json(toFunkoDetail(row)) : notFound('Funko', String(params.funkoId));
  }),
];
