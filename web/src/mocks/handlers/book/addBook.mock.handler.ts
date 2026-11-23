import { http } from 'msw/http';
import { delay } from 'msw/utils/delay';
import { SectionUtil } from '@app-types/utility';
import { MOCK_DELAY } from '@mocks/handlers';
import { nextEntryId } from '@mocks/mockEntries';
import { badRequest, created, toBookModel } from '@mocks/mockResponses';
import { mockStore } from '@mocks/mockStore';
import type { MockBookRow } from '@mocks/mockStore.type';
import { nowIso } from '@mocks/mockStoreUtils';
import type { CreateBook } from '@services/bookService/bookService.type';
import { bookIsbnRefusal, bookReferenceRefusal } from './bookMockUtils';

// Only the name is required; a category, author or series must be a Books one (400 otherwise), and the ISBN no other
// book's (409), like the API.
export default (baseUrl: string) => [
  http.post(`${baseUrl}/books`, async ({ request }) => {
    await delay(MOCK_DELAY);

    const body = (await request.json()) as Partial<CreateBook>;
    const name = body.name?.trim() ?? '';

    if (name.length === 0) return badRequest('Request validation failed');

    const refusal = bookReferenceRefusal(body) ?? bookIsbnRefusal(body.isbn);

    if (refusal) return refusal;

    const row: MockBookRow = {
      id: nextEntryId(),
      section: SectionUtil.BOOKS,
      name,
      categoryId: body.categoryId ?? null,
      authorId: body.authorId ?? null,
      seriesId: body.seriesId ?? null,
      isbn: body.isbn ?? null,
      format: body.format ?? null,
      volumeNumber: body.volumeNumber ?? null,
      createdAt: nowIso(),
      updatedAt: nowIso(),
    };

    mockStore.books.push(row);

    return created(toBookModel(row));
  }),
];
