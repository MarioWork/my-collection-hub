import { http, HttpResponse } from 'msw/http';
import { delay } from 'msw/utils/delay';
import type { BookApiModel } from '@app-types/models';
import { MOCK_DELAY } from '@mocks/handlers';
import { orderBySharedSort } from '@mocks/mockEntryFilters';
import { pageMockList, paginateMockList } from '@mocks/mockListUtils';
import { toBookModel } from '@mocks/mockResponses';
import { BookApiSearchFields, BookApiSortingFields } from '@services/bookService/bookService';
import { filterBooks } from './bookSearchUtils';

export default (baseUrl: string) => [
  http.get(`${baseUrl}/books`, async ({ request }) => {
    await delay(MOCK_DELAY);

    const params = new URL(request.url).searchParams;
    const books: BookApiModel[] = filterBooks(params).map(toBookModel);
    const sharedOrder = orderBySharedSort(books, params, params.get(BookApiSearchFields.QUERY) ?? '');

    if (sharedOrder) return HttpResponse.json(pageMockList(params, sharedOrder));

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
