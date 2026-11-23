import { http, HttpResponse } from 'msw/http';
import { delay } from 'msw/utils/delay';
import { MOCK_DELAY } from '@mocks/handlers';
import { notFound, toBookDetail } from '@mocks/mockResponses';
import { findBook } from './bookMockUtils';

export default (baseUrl: string) => [
  http.get(`${baseUrl}/books/:bookId`, async ({ params }) => {
    await delay(MOCK_DELAY);

    const row = findBook(params.bookId);

    return row ? HttpResponse.json(toBookDetail(row)) : notFound('Book', String(params.bookId));
  }),
];
