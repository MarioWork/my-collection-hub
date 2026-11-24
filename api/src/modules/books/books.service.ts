import { isUniqueViolation } from '../../lib/databaseErrors.ts';
import { BadRequestError, ConflictError, NotFoundError } from '../../lib/httpErrors.ts';
import { logger } from '../../lib/logger.ts';
import { BOOKS_SECTION, SECTION_ENTRY_NOUNS, type Section } from '../../lib/sections.ts';
import { categoryExistsInSection } from '../categories/categories.service.ts';
import {
  assertNewEntryCollections,
  deleteEntry,
  getEntryExtras,
  getEntryExtrasOf,
  getEntryImages,
} from '../entries/entries.service.ts';
import { NO_ENTRY_EXTRAS, type DeleteEntryQuery, type EntryExtras } from '../entries/entries.type.ts';
import { managedValueExistsInSection } from '../managedLists/managedLists.service.ts';
import { seriesExistsInSection } from '../series/series.service.ts';
import { booksRepository, type BookRow } from './books.repository.ts';
import type {
  BookDetailResponse,
  BookListResponse,
  BookResponse,
  CreateBook,
  ListBooksQuery,
  UpdateBook,
} from './books.schema.ts';

const ENTITY = SECTION_ENTRY_NOUNS[BOOKS_SECTION];

const log = logger.child({ module: 'books' });

// A category, author or series a body points at that does not exist, or is in another section, is the caller's input
// error: 400.
type ReferenceCheck = { label: string; exists: (id: number, section: Section) => Promise<boolean> };

type ReferenceIds = Pick<UpdateBook, 'categoryId' | 'authorId' | 'seriesId'>;

const REFERENCE_CHECKS: Record<keyof ReferenceIds, ReferenceCheck> = {
  categoryId: { label: 'Category', exists: categoryExistsInSection },
  authorId: { label: 'Author', exists: (id, section) => managedValueExistsInSection('AUTHORS', id, section) },
  seriesId: { label: 'Series', exists: seriesExistsInSection },
};

function toResponse(row: BookRow, extras: EntryExtras): BookResponse {
  return {
    id: row.id,
    name: row.name,
    category: row.category,
    author: row.author,
    series: row.series,
    isbn: row.isbn,
    format: row.format,
    volumeNumber: row.volumeNumber,
    primaryImage: extras.primaryImage,
    collections: extras.collections,
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
  };
}

async function toSingleResponse(row: BookRow): Promise<BookResponse> {
  return toResponse(row, await getEntryExtrasOf(row.id));
}

// Every id the body sets (not null, not left out) must be one of the Books section's.
async function assertReferences(ids: ReferenceIds): Promise<void> {
  for (const [field, check] of Object.entries(REFERENCE_CHECKS) as [keyof ReferenceIds, ReferenceCheck][]) {
    const id = ids[field];
    const isSet = id !== undefined && id !== null;

    if (isSet && !(await check.exists(id, BOOKS_SECTION))) {
      throw new BadRequestError(`${check.label} ${id} does not exist in the book's section (Books)`);
    }
  }
}

function isbnTakenError(isbn: string, existingId: number | undefined): ConflictError {
  return new ConflictError(`Another book already has the ISBN ${isbn}`, existingId);
}

// An ISBN another book already has is a 409 that names it.
async function assertIsbnFree(isbn: string | null | undefined, bookId?: number): Promise<void> {
  if (!isbn) return;

  const existingId = await booksRepository.findIdByIsbn(isbn);
  const isOtherBook = existingId !== undefined && existingId !== bookId;

  if (isOtherBook) throw isbnTakenError(isbn, existingId);
}

// The write, with the partial unique index as the last word: another book that took the ISBN after the check above
// (two saves at once) gets the same 409 in words, not the generic one.
async function withIsbnGuard<Row>(isbn: string | null | undefined, write: () => Promise<Row>): Promise<Row> {
  try {
    return await write();
  } catch (error: unknown) {
    // The ISBN index is the only unique one an entry and its book details have.
    const isUniqueClash = isUniqueViolation(error);

    if (isbn && isUniqueClash) throw isbnTakenError(isbn, await booksRepository.findIdByIsbn(isbn));

    throw error;
  }
}

export async function getBooks(query: ListBooksQuery): Promise<BookListResponse> {
  const { data, totalResultNumber } = await booksRepository.list(query);
  const extras = await getEntryExtras(data.map((row) => row.id));

  return {
    data: data.map((row) => toResponse(row, extras.get(row.id) ?? NO_ENTRY_EXTRAS)),
    totalResultNumber,
    currentPage: query.page,
  };
}

export async function getBook(id: number): Promise<BookDetailResponse> {
  const row = await booksRepository.findById(id);

  if (!row) throw new NotFoundError(ENTITY, id);

  const [response, images] = await Promise.all([toSingleResponse(row), getEntryImages(id)]);

  return { ...response, images };
}

export async function addBook(data: CreateBook): Promise<BookResponse> {
  await assertReferences(data);
  await assertIsbnFree(data.isbn);
  await assertNewEntryCollections(data.collectionIds, BOOKS_SECTION);

  const row = await withIsbnGuard(data.isbn, () => booksRepository.create(data));

  log.info({ bookId: row.id }, 'book created');

  return toSingleResponse(row);
}

export async function updateBook(id: number, data: UpdateBook): Promise<BookResponse> {
  const current = await booksRepository.findById(id);

  if (!current) throw new NotFoundError(ENTITY, id);

  await assertReferences(data);
  await assertIsbnFree(data.isbn, id);

  const row = await withIsbnGuard(data.isbn, () => booksRepository.update(id, data));

  if (!row) throw new NotFoundError(ENTITY, id);

  return toSingleResponse(row);
}

// A book in a collection stays unless `force` is set; the rules are every entry's (the entries service).
export async function deleteBook(id: number, query: DeleteEntryQuery): Promise<void> {
  await deleteEntry(id, BOOKS_SECTION, query);
}
