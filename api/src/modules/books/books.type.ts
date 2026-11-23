// What other modules (and the seed) may import from books (node-ts-api §3): which entries are books, and the fixed
// formats a book can have.
import type { Prisma } from '../../generated/prisma/client.ts';
import { BOOKS_SECTION } from '../../lib/sections.ts';

// Which entries are books: the Books section's, each with its details row.
export const BOOK_ENTRY_WHERE = {
  section: BOOKS_SECTION,
  bookDetails: { isNot: null },
} as const satisfies Prisma.EntryWhereInput;

// Matches the `BookFormat` enum in prisma/schema.prisma; the repositories fail to compile if the two drift apart.
export const BOOK_FORMATS = ['HARDCOVER', 'PAPERBACK', 'COMIC', 'MANGA'] as const;
export type BookFormat = (typeof BOOK_FORMATS)[number];
