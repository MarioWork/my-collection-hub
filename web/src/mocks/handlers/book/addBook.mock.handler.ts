import { http } from 'msw/http';
import { delay } from 'msw/utils/delay';
import { SectionUtil } from '@app-types/utility';
import { MOCK_DELAY } from '@mocks/handlers';
import { addFirstCopies, newEntryCollections } from '@mocks/mockCopies';
import { validEntryName } from '@mocks/mockEntryBodies';
import { nextEntryId } from '@mocks/mockEntries';
import { badRequest, created, toBookModel, VALIDATION_MESSAGE } from '@mocks/mockResponses';
import { mockStore } from '@mocks/mockStore';
import type { MockBookRow } from '@mocks/mockStore.type';
import { nowIso } from '@mocks/mockStoreUtils';
import type { CreateBook } from '@services/bookService/bookService.type';
import { bookIsbnRefusal, bookRefusal, withStoredIsbn } from './bookMockUtils';

// Only the name is required; the format, volume and ISBN as the schema takes them and a category, author or series a
// Books one (400 otherwise), and the ISBN no other book's (409), like the API.
export default (baseUrl: string) => [
  http.post(`${baseUrl}/books`, async ({ request }) => {
    await delay(MOCK_DELAY);

    const { collectionIds, ...sent } = (await request.json()) as Partial<CreateBook>;
    const name = validEntryName(sent.name);

    if (name === undefined) return badRequest(VALIDATION_MESSAGE);

    const invalid = bookRefusal(sent);

    if (invalid) return invalid;

    const body = withStoredIsbn(sent);
    const taken = bookIsbnRefusal(body.isbn);

    if (taken) return taken;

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

    const copies = newEntryCollections(SectionUtil.BOOKS, collectionIds);

    if ('refusal' in copies) return copies.refusal;

    mockStore.books.push(row);
    addFirstCopies(row.id, copies.collectionIds);

    return created(toBookModel(row));
  }),
];
