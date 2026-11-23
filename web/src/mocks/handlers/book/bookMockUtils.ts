import { SectionUtil } from '@app-types/utility';
import { badRequest, conflict } from '@mocks/mockResponses';
import { mockStore } from '@mocks/mockStore';
import type { MockSectionRow } from '@mocks/mockStore.type';
import type { UpdateBook } from '@services/bookService/bookService.type';

type ReferenceIds = Pick<UpdateBook, 'categoryId' | 'authorId' | 'seriesId'>;

type MockReferenceRow = MockSectionRow & { id: number };

type ReferenceCheck = { label: string; rows: () => MockReferenceRow[] };

const REFERENCE_CHECKS: Record<keyof ReferenceIds, ReferenceCheck> = {
  categoryId: { label: 'Category', rows: () => mockStore.categories },
  authorId: { label: 'Author', rows: () => mockStore.authors },
  seriesId: { label: 'Series', rows: () => mockStore.series },
};

// The API's 400 when a body points at a category, author or series that is not one of the Books section's.
export function bookReferenceRefusal(ids: ReferenceIds): Response | undefined {
  for (const [field, check] of Object.entries(REFERENCE_CHECKS) as [keyof ReferenceIds, ReferenceCheck][]) {
    const id = ids[field];
    const isSet = id !== undefined && id !== null;
    const exists = check.rows().some((row) => row.id === id && row.section === SectionUtil.BOOKS);

    if (isSet && !exists) return badRequest(`${check.label} ${id} does not exist in the book's section (Books)`);
  }

  return undefined;
}

// The API's 409 in words when another book already has the ISBN (the web sends it without hyphens).
export function bookIsbnRefusal(isbn: string | null | undefined, bookId?: number): Response | undefined {
  if (!isbn) return undefined;

  const other = mockStore.books.find((book) => book.isbn === isbn && book.id !== bookId);

  return other ? conflict(`Another book already has the ISBN ${isbn}`, other.id) : undefined;
}

export function findBook(bookId: string | readonly string[] | undefined) {
  return mockStore.books.find((book) => String(book.id) === String(bookId));
}
