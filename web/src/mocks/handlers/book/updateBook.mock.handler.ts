import { http, HttpResponse } from 'msw/http';
import { delay } from 'msw/utils/delay';
import { SectionUtil } from '@app-types/utility';
import { MOCK_DELAY } from '@mocks/handlers';
import { createOnlyFieldsRefusal } from '@mocks/mockCopies';
import { updatedEntryName } from '@mocks/mockEntryBodies';
import { badRequest, entryNotFound, toBookModel, VALIDATION_MESSAGE } from '@mocks/mockResponses';
import { nowIso } from '@mocks/mockStoreUtils';
import type { UpdateBook } from '@services/bookService/bookService.type';
import { bookIsbnRefusal, bookRefusal, findBook, withStoredIsbn } from './bookMockUtils';

// A partial update; null clears an optional field. A name sent is trimmed, and refused blank or too long.
export default (baseUrl: string) => [
  http.patch(`${baseUrl}/books/:bookId`, async ({ params, request }) => {
    await delay(MOCK_DELAY);

    const row = findBook(params.bookId);

    if (!row) return entryNotFound(SectionUtil.BOOKS, String(params.bookId));

    const sent = (await request.json()) as UpdateBook;
    const createOnly = createOnlyFieldsRefusal(sent);

    if (createOnly) return createOnly;

    const name = updatedEntryName(sent.name, row.name);

    if (name === undefined) return badRequest(VALIDATION_MESSAGE);

    const invalid = bookRefusal(sent);

    if (invalid) return invalid;

    const body = withStoredIsbn(sent);
    const taken = bookIsbnRefusal(body.isbn, row.id);

    if (taken) return taken;

    Object.assign(row, body, { name, updatedAt: nowIso() });

    return HttpResponse.json(toBookModel(row));
  }),
];
