import { http, HttpResponse } from 'msw/http';
import { delay } from 'msw/utils/delay';
import { MOCK_DELAY } from '@mocks/handlers';
import { notFound, toLegoSetDetail } from '@mocks/mockResponses';
import { findLegoSet, LEGO_SET_ENTITY } from './legoSetMockUtils';

export default (baseUrl: string) => [
  http.get(`${baseUrl}/lego/:setId`, async ({ params }) => {
    await delay(MOCK_DELAY);

    const row = findLegoSet(params.setId);

    return row ? HttpResponse.json(toLegoSetDetail(row)) : notFound(LEGO_SET_ENTITY, String(params.setId));
  }),
];
