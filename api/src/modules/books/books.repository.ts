// A book is an entry of the Books section (`entries`) with its `book_details` row; inside this module its entry id is
// called the book id.
import type { Prisma } from '../../generated/prisma/client.ts';
import {
  entryListOrderBy,
  entryListWhere,
  NAMED_SELECT,
  type NamedRow,
  type SectionWordConditions,
} from '../../lib/entryFilters.ts';
import { firstCopiesCreate } from '../../lib/entryCopies.ts';
import { containsText } from '../../lib/likePatterns.ts';
import { toSkipTake } from '../../lib/pagination.ts';
import { prisma, reloadIfUpdated } from '../../lib/prisma.ts';
import { BOOKS_SECTION } from '../../lib/sections.ts';
import { normalizeIsbn } from './books.isbn.ts';
import type { CreateBook, ListBooksQuery, UpdateBook } from './books.schema.ts';
import { BOOKS_ENTRY_WHERE, type BookFormat } from './books.type.ts';

const BOOK_SELECT = {
  id: true,
  name: true,
  category: NAMED_SELECT,
  bookDetails: {
    select: { author: NAMED_SELECT, series: NAMED_SELECT, isbn: true, format: true, volumeNumber: true },
  },
  createdAt: true,
  updatedAt: true,
} as const satisfies Prisma.EntrySelect;

type SelectedBook = Prisma.EntryGetPayload<{ select: typeof BOOK_SELECT }>;

export type BookRow = {
  id: number;
  name: string;
  category: NamedRow | null;
  author: NamedRow | null;
  series: NamedRow | null;
  isbn: string | null;
  format: BookFormat | null;
  volumeNumber: number | null;
  createdAt: Date;
  updatedAt: Date;
};

// The details columns, apart from the shared entry ones.
type DetailFields = Pick<UpdateBook, 'authorId' | 'seriesId' | 'isbn' | 'format' | 'volumeNumber'>;

function toRow({ bookDetails, ...entry }: SelectedBook): BookRow {
  return {
    ...entry,
    author: bookDetails?.author ?? null,
    series: bookDetails?.series ?? null,
    isbn: bookDetails?.isbn ?? null,
    format: bookDetails?.format ?? null,
    volumeNumber: bookDetails?.volumeNumber ?? null,
  };
}

// The ISBN part of a search word, typed with hyphens or not ("978-0-552" finds 9780552...). A word with no digits
// left ("-") looks for no ISBN.
function isbnCondition(word: string): Prisma.EntryWhereInput[] {
  const isbnPart = normalizeIsbn(word);

  return isbnPart.length > 0 ? [{ bookDetails: { is: { isbn: containsText(isbnPart) } } }] : [];
}

// What one search word may hit besides the shared fields: the author's or the series' name, or the ISBN.
const bookWordConditions: SectionWordConditions = (word) => [
  { bookDetails: { is: { author: { is: { name: containsText(word) } } } } },
  { bookDetails: { is: { series: { is: { name: containsText(word) } } } } },
  ...isbnCondition(word),
];

function detailFilters({ authorId, seriesId, format }: ListBooksQuery): Prisma.EntryWhereInput[] {
  const filters: Prisma.EntryWhereInput[] = [];

  if (authorId) filters.push({ bookDetails: { is: { authorId: { in: authorId } } } });
  if (seriesId) filters.push({ bookDetails: { is: { seriesId: { in: seriesId } } } });
  if (format) filters.push({ bookDetails: { is: { format: { in: format } } } });

  return filters;
}

function buildListWhere(query: ListBooksQuery): Prisma.EntryWhereInput {
  const shared = entryListWhere({ ...query, section: BOOKS_SECTION }, bookWordConditions);

  return { AND: [shared, BOOKS_ENTRY_WHERE, ...detailFilters(query)] };
}

async function findById(id: number): Promise<BookRow | undefined> {
  const book = await prisma.entry.findFirst({ where: { id, ...BOOKS_ENTRY_WHERE }, select: BOOK_SELECT });

  return book ? toRow(book) : undefined;
}

export const booksRepository = {
  findById,

  // The book that already has this ISBN, if any (ISBNs are unique when present).
  findIdByIsbn: async (isbn: string): Promise<number | undefined> => {
    const details = await prisma.bookDetails.findFirst({ where: { isbn }, select: { entryId: true } });

    return details?.entryId;
  },

  list: async (query: ListBooksQuery): Promise<{ data: BookRow[]; totalResultNumber: number }> => {
    const where = buildListWhere(query);
    const [rows, totalResultNumber] = await prisma.$transaction([
      prisma.entry.findMany({
        where,
        select: BOOK_SELECT,
        orderBy: entryListOrderBy(query.sorting_fields, query.direction),
        ...toSkipTake(query),
      }),
      prisma.entry.count({ where }),
    ]);

    return { data: rows.map(toRow), totalResultNumber };
  },

  // The entry and its details in one write.
  create: async ({ name, categoryId, collectionIds, copies, ...details }: CreateBook): Promise<BookRow> => {
    const detailFields: DetailFields = details;

    const created = await prisma.entry.create({
      data: {
        section: BOOKS_SECTION,
        name,
        categoryId,
        bookDetails: { create: detailFields },
        collectionItems: firstCopiesCreate(collectionIds, copies),
      },
      select: BOOK_SELECT,
    });

    return toRow(created);
  },

  // Both rows in one transaction. The entry's `updatedAt` moves even when only details change: it is the book's.
  update: async (id: number, { name, categoryId, ...details }: UpdateBook): Promise<BookRow | undefined> => {
    const detailFields: DetailFields = details;

    const write = await prisma.$transaction(async (tx) => {
      const entryWrite = await tx.entry.updateMany({
        where: { id, ...BOOKS_ENTRY_WHERE },
        data: { name, categoryId, updatedAt: new Date() },
      });

      if (entryWrite.count > 0) await tx.bookDetails.updateMany({ where: { entryId: id }, data: detailFields });

      return entryWrite;
    });

    return reloadIfUpdated(write, () => findById(id));
  },
};
