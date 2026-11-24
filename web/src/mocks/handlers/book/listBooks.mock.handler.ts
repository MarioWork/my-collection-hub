import { http, HttpResponse } from 'msw/http';
import { delay } from 'msw/utils/delay';
import type { BookApiModel } from '@app-types/models';
import { MOCK_DELAY } from '@mocks/handlers';
import { paginateMockList } from '@mocks/mockListUtils';
import { toBookModel } from '@mocks/mockResponses';
import { BookApiSortingFields } from '@services/bookService/bookService';
import { filterBooks } from './bookSearchUtils';

export default (baseUrl: string) => [
  http.get(`${baseUrl}/books`, async ({ request }) => {
    await delay(MOCK_DELAY);

    const books: BookApiModel[] = filterBooks(new URL(request.url).searchParams).map(toBookModel);

    return HttpResponse.json(
      paginateMockList(request, books, {
        sorts: {
          [BookApiSortingFields.NAME]: (book) => book.name,
          [BookApiSortingFields.CREATION_DATE]: (book) => book.createdAt,
        },
      }),
    );
  }),
];
