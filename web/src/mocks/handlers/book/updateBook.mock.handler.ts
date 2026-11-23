import { http, HttpResponse } from 'msw/http';
import { delay } from 'msw/utils/delay';
import { MOCK_DELAY } from '@mocks/handlers';
import { notFound, toBookModel } from '@mocks/mockResponses';
import { nowIso } from '@mocks/mockStoreUtils';
import type { UpdateBook } from '@services/bookService/bookService.type';
import { bookIsbnRefusal, bookReferenceRefusal, findBook } from './bookMockUtils';

// A partial update; null clears an optional field.
export default (baseUrl: string) => [
  http.patch(`${baseUrl}/books/:bookId`, async ({ params, request }) => {
    await delay(MOCK_DELAY);

    const row = findBook(params.bookId);

    if (!row) return notFound('Book', String(params.bookId));

    const body = (await request.json()) as UpdateBook;
    const refusal = bookReferenceRefusal(body) ?? bookIsbnRefusal(body.isbn, row.id);

    if (refusal) return refusal;

    Object.assign(row, body, { updatedAt: nowIso() });

    return HttpResponse.json(toBookModel(row));
  }),
];
