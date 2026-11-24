import { z } from 'zod';
import { IdParamSchema, IdSchema } from '../../lib/ids.ts';
import { paginatedResponseSchema } from '../../lib/pagination.ts';
import { enumListQuerySchema, IdListQuerySchema } from '../../lib/queryParams.ts';
import {
  ENTRY_NAME_MAX_LENGTH,
  NewEntryCollectionIdsSchema,
  NewEntryCopiesSchema,
  EntryImageResponseSchema,
  EntryListQuerySchema,
  NamedRefSchema,
  PrimaryImageSchema,
} from '../entries/entries.type.ts';
import { ISBN_PATTERN, normalizeIsbn } from './books.isbn.ts';
import { BOOK_FORMATS, BOOK_ISBN_INPUT_MAX_LENGTH, BOOK_VOLUME_MAX, BOOK_VOLUME_MIN } from './books.type.ts';

export const BookParamsSchema = z.object({
  bookId: IdParamSchema,
});

// Typed with or without hyphens and spaces; stored without them (books.isbn.ts).
const IsbnSchema = z
  .string()
  .trim()
  .max(BOOK_ISBN_INPUT_MAX_LENGTH)
  .transform(normalizeIsbn)
  .pipe(z.string().regex(ISBN_PATTERN, 'An ISBN is 10 or 13 digits (an ISBN-10 may end in X)'));

// Only the name is required. null clears an optional field on a patch.
export const CreateBookSchema = z.strictObject({
  name: z.string().trim().min(1).max(ENTRY_NAME_MAX_LENGTH),
  collectionIds: NewEntryCollectionIdsSchema,
  copies: NewEntryCopiesSchema,
  categoryId: IdSchema.nullable().optional(),
  authorId: IdSchema.nullable().optional(),
  seriesId: IdSchema.nullable().optional(),
  isbn: IsbnSchema.nullable().optional(),
  format: z.enum(BOOK_FORMATS).nullable().optional(),
  volumeNumber: z.number().int().min(BOOK_VOLUME_MIN).max(BOOK_VOLUME_MAX).nullable().optional(),
});

// Its copies change through collection items, never here.
export const UpdateBookSchema = CreateBookSchema.omit({ collectionIds: true, copies: true }).partial();

// The shared entry filters, plus the book's own.
export const ListBooksQuerySchema = EntryListQuerySchema.extend({
  authorId: IdListQuerySchema.optional(),
  seriesId: IdListQuerySchema.optional(),
  format: enumListQuerySchema(BOOK_FORMATS).optional(),
});

export const BookResponseSchema = z
  .object({
    id: z.number().int(),
    name: z.string(),
    category: NamedRefSchema.nullable(),
    author: NamedRefSchema.nullable(),
    series: NamedRefSchema.nullable(),
    isbn: z.string().nullable(),
    format: z.enum(BOOK_FORMATS).nullable(),
    volumeNumber: z.number().int().nullable(),
    primaryImage: PrimaryImageSchema.nullable(),
    collections: z.array(NamedRefSchema),
    createdAt: z.iso.datetime(),
    updatedAt: z.iso.datetime(),
  })
  .meta({ id: 'Book' });

export const BookDetailResponseSchema = BookResponseSchema.extend({
  images: z.array(EntryImageResponseSchema),
}).meta({ id: 'BookDetail' });

export const BookListResponseSchema = paginatedResponseSchema(BookResponseSchema);

export type CreateBook = z.infer<typeof CreateBookSchema>;
export type UpdateBook = z.infer<typeof UpdateBookSchema>;
export type ListBooksQuery = z.infer<typeof ListBooksQuerySchema>;
export type BookResponse = z.infer<typeof BookResponseSchema>;
export type BookDetailResponse = z.infer<typeof BookDetailResponseSchema>;
export type BookListResponse = z.infer<typeof BookListResponseSchema>;
