import { BookFormatUtil, SectionUtil } from '@app-types/utility';
import {
  hasOnlyFields,
  isAllowedValue,
  isWholeNumberIn,
  referenceRefusal,
  type MockReferenceChecks,
} from '@mocks/mockEntryBodies';
import { badRequest, conflict, VALIDATION_MESSAGE } from '@mocks/mockResponses';
import { mockStore } from '@mocks/mockStore';
import type { UpdateBook } from '@services/bookService/bookService.type';
import { ISBN_INPUT_MAX_LENGTH, ISBN_PATTERN, normalizeIsbn } from '@utils/bookUtils';

// The API's range for a volume number (api/src/modules/books/books.type.ts): from 1 to the database's integer cap.
const BOOK_VOLUME_MIN = 1;
const BOOK_VOLUME_MAX = 2_147_483_647;

// The fields a book body may send (api/src/modules/books/books.schema.ts).
const BOOK_FIELDS = ['name', 'categoryId', 'authorId', 'seriesId', 'isbn', 'format', 'volumeNumber'] as const;

const BOOK_FORMATS = Object.values(BookFormatUtil);

const BOOK_REFERENCE_CHECKS: MockReferenceChecks<UpdateBook> = {
  categoryId: { label: 'Category', rows: () => mockStore.categories },
  authorId: { label: 'Author', rows: () => mockStore.authors },
  seriesId: { label: 'Series', rows: () => mockStore.series },
};

// An ISBN as the API's schema takes it: left out, null, or 10 or 13 digits once its hyphens and spaces are gone.
function isIsbnAccepted(isbn: unknown): boolean {
  if (isbn === undefined || isbn === null) return true;
  if (typeof isbn !== 'string') return false;

  const isShortEnough = isbn.trim().length <= ISBN_INPUT_MAX_LENGTH;

  return isShortEnough && ISBN_PATTERN.test(normalizeIsbn(isbn));
}

// The API's 400s for a book body: a field it does not know, a format, volume number or ISBN its schema refuses (validation), or a category,
// author or series that is not one of the Books section's.
export function bookRefusal(body: UpdateBook): Response | undefined {
  const isValid =
    hasOnlyFields(body, BOOK_FIELDS) &&
    isAllowedValue(body.format, BOOK_FORMATS) &&
    isWholeNumberIn(body.volumeNumber, BOOK_VOLUME_MIN, BOOK_VOLUME_MAX) &&
    isIsbnAccepted(body.isbn);

  if (!isValid) return badRequest(VALIDATION_MESSAGE);

  return referenceRefusal(SectionUtil.BOOKS, body, BOOK_REFERENCE_CHECKS);
}

// The body with its ISBN stored the API's way: without hyphens or spaces ("978-0-552-12848-3" → "9780552128483").
export function withStoredIsbn<Body extends UpdateBook>(body: Body): Body {
  if (typeof body.isbn !== 'string') return body;

  return { ...body, isbn: normalizeIsbn(body.isbn) };
}

// The API's 409 in words when another book already has the ISBN (compared as stored).
export function bookIsbnRefusal(isbn: string | null | undefined, bookId?: number): Response | undefined {
  if (!isbn) return undefined;

  const other = mockStore.books.find((book) => book.isbn === isbn && book.id !== bookId);

  return other ? conflict(`Another book already has the ISBN ${isbn}`, other.id) : undefined;
}

export function findBook(bookId: string | readonly string[] | undefined) {
  return mockStore.books.find((book) => String(book.id) === String(bookId));
}
