// What other modules (and the seed) may import from books (node-ts-api §3): which entries are books, the fixed
// formats a book can have, and the limits of its fields.
import type { Prisma } from '../../generated/prisma/client.ts';
import { MAX_ID } from '../../lib/ids.ts';
import { BOOKS_SECTION } from '../../lib/sections.ts';

// Which entries are books: the Books section's, each with its details row.
export const BOOKS_ENTRY_WHERE = {
  section: BOOKS_SECTION,
  bookDetails: { isNot: null },
} as const satisfies Prisma.EntryWhereInput;

// Matches the `BookFormat` enum in prisma/schema.prisma; the repositories fail to compile if the two drift apart.
export const BOOK_FORMATS = ['HARDCOVER', 'PAPERBACK', 'COMIC', 'MANGA'] as const;
export type BookFormat = (typeof BOOK_FORMATS)[number];

// Room for an ISBN-13 typed with hyphens and spaces.
export const BOOK_ISBN_INPUT_MAX_LENGTH = 30;

// A volume number counts from 1; the top is the id cap, so any number a database integer holds.
export const BOOK_VOLUME_MIN = 1;
export const BOOK_VOLUME_MAX = MAX_ID;
