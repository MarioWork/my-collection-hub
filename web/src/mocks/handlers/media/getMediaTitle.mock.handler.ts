import { http, HttpResponse } from 'msw/http';
import { delay } from 'msw/utils/delay';
import { MOCK_DELAY } from '@mocks/handlers';
import { notFound, toMediaTitleDetail } from '@mocks/mockResponses';
import { findMediaTitle } from './mediaMockUtils';

export default (baseUrl: string) => [
  http.get(`${baseUrl}/media/:titleId`, async ({ params }) => {
    await delay(MOCK_DELAY);

    const row = findMediaTitle(params.titleId);

    return row ? HttpResponse.json(toMediaTitleDetail(row)) : notFound('Title', String(params.titleId));
  }),
];
