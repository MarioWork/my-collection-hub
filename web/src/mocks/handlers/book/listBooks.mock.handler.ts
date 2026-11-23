import { http, HttpResponse } from 'msw/http';
import { delay } from 'msw/utils/delay';
import type { BookApiModel } from '@app-types/models';
import { MOCK_DELAY } from '@mocks/handlers';
import { filterEntries, nameOf, type MockEntryFilterFields } from '@mocks/mockEntryFilters';
import { idList, paginateMockList, valueList } from '@mocks/mockListUtils';
import { toBookModel } from '@mocks/mockResponses';
import { mockStore } from '@mocks/mockStore';
import type { MockBookRow } from '@mocks/mockStore.type';
import { BookApiSearchFields, BookApiSortingFields } from '@services/bookService/bookService';
import { normalizeIsbn } from '@utils/bookUtils';

const SHARED_FILTER_FIELDS: MockEntryFilterFields = {
  query: BookApiSearchFields.QUERY,
  categoryId: BookApiSearchFields.CATEGORY_ID,
  collectionId: BookApiSearchFields.COLLECTION_ID,
  tagId: BookApiSearchFields.TAG_ID,
};

function isOneOf(value: string | number | null, wanted: (string | number)[] | undefined): boolean {
  return !wanted || (value !== null && wanted.includes(value));
}

// What a search word may hit in a book, besides the shared fields: its author and its series.
function bookNames(book: MockBookRow): string[] {
  return [nameOf(mockStore.authors, book.authorId), nameOf(mockStore.series, book.seriesId)];
}

// A word hits the ISBN typed with hyphens or not, like the API ("978-0-552" finds 9780552...).
function matchesIsbn(book: MockBookRow, word: string): boolean {
  const isbnPart = normalizeIsbn(word);

  return isbnPart.length > 0 && (book.isbn ?? '').includes(isbnPart);
}

// The filters the API applies before paging: the shared ones, then author, series and format.
function filterBooks(params: URLSearchParams): MockBookRow[] {
  const authorIds = idList(params.get(BookApiSearchFields.AUTHOR_ID));
  const seriesIds = idList(params.get(BookApiSearchFields.SERIES_ID));
  const formats = valueList(params.get(BookApiSearchFields.FORMAT));

  return filterEntries(mockStore.books, params, SHARED_FILTER_FIELDS, bookNames, matchesIsbn)
    .filter((book) => isOneOf(book.authorId, authorIds))
    .filter((book) => isOneOf(book.seriesId, seriesIds))
    .filter((book) => isOneOf(book.format, formats));
}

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
