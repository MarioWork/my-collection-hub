import { http } from 'msw/http';
import { delay } from 'msw/utils/delay';
import { SectionUtil } from '@app-types/utility';
import { MOCK_DELAY } from '@mocks/handlers';
import { deleteEntry } from '@mocks/mockEntries';
import { entryNotFound } from '@mocks/mockResponses';
import { mockStore } from '@mocks/mockStore';
import { findBook } from './bookMockUtils';

// A book in a collection needs force=true, which removes it from them first.
export default (baseUrl: string) => [
  http.delete(`${baseUrl}/books/:bookId`, async ({ params, request }) => {
    await delay(MOCK_DELAY);

    const row = findBook(params.bookId);

    if (!row) return entryNotFound(SectionUtil.BOOKS, String(params.bookId));

    return deleteEntry(request, row, () => {
      mockStore.books = mockStore.books.filter((book) => book.id !== row.id);
    });
  }),
];
