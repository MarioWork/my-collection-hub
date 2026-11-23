import { http } from 'msw/http';
import { delay } from 'msw/utils/delay';
import { MOCK_DELAY } from '@mocks/handlers';
import { isTrueParam } from '@mocks/mockListUtils';
import { forgetEntryRows, inCollectionsMessage } from '@mocks/mockEntries';
import { inCollections, noContent, notFound } from '@mocks/mockResponses';
import { mockStore } from '@mocks/mockStore';
import { findBook } from './bookMockUtils';

const FORCE_PARAM = 'force';
const BOOK_NOUN = 'book';

// A book in a collection needs force=true, which removes it from them first.
export default (baseUrl: string) => [
  http.delete(`${baseUrl}/books/:bookId`, async ({ params, request }) => {
    await delay(MOCK_DELAY);

    const row = findBook(params.bookId);

    if (!row) return notFound('Book', String(params.bookId));

    const isForced = isTrueParam(new URL(request.url).searchParams.get(FORCE_PARAM));
    const isInCollections = mockStore.items.some((item) => item.entryId === row.id);

    if (isInCollections && !isForced) return inCollections(inCollectionsMessage(row.id, BOOK_NOUN));

    forgetEntryRows(row.id);
    mockStore.books = mockStore.books.filter((book) => book.id !== row.id);

    return noContent();
  }),
];
