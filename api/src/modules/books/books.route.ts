import type { FastifyPluginAsyncZod } from '@fastify/type-provider-zod';
import { z } from 'zod';
import { ErrorResponseSchema } from '../../lib/errorHandler.ts';
import { DeleteEntryQuerySchema } from '../entries/entries.type.ts';
import {
  CreateBookSchema,
  ListBooksQuerySchema,
  BookDetailResponseSchema,
  BookListResponseSchema,
  BookParamsSchema,
  BookResponseSchema,
  UpdateBookSchema,
} from './books.schema.ts';
import { addBook, deleteBook, getBook, getBooks, updateBook } from './books.service.ts';

const TAGS = ['books'];

// The Books section's one job, under /books. A book's images are an entry's (`/entries/:entryId/images`), its
// copies are collection items, and its author is a managed list (/authors) and its series a Books series (/series).

export const booksRoutes: FastifyPluginAsyncZod = async (app) => {
  app.get(
    '/',
    {
      prefixTrailingSlash: 'no-slash',
      schema: {
        tags: TAGS,
        summary: 'List and search books (q searches name, category, author, series, ISBN, collection and tag)',
        querystring: ListBooksQuerySchema,
        response: { 200: BookListResponseSchema, 400: ErrorResponseSchema },
      },
    },
    async (request) => getBooks(request.query),
  );

  app.get(
    '/:bookId',
    {
      schema: {
        tags: TAGS,
        summary: 'Get a book with all its images',
        params: BookParamsSchema,
        response: { 200: BookDetailResponseSchema, 400: ErrorResponseSchema, 404: ErrorResponseSchema },
      },
    },
    async (request) => getBook(request.params.bookId),
  );

  app.post(
    '/',
    {
      prefixTrailingSlash: 'no-slash',
      schema: {
        tags: TAGS,
        summary: 'Create a book (only the name is required; 409 when another book has the ISBN)',
        body: CreateBookSchema,
        response: { 201: BookResponseSchema, 400: ErrorResponseSchema, 409: ErrorResponseSchema },
      },
    },
    async (request, reply) => {
      const book = await addBook(request.body);

      return reply.code(201).send(book);
    },
  );

  app.patch(
    '/:bookId',
    {
      schema: {
        tags: TAGS,
        summary: 'Update a book (null clears an optional field; 409 when another book has the ISBN)',
        params: BookParamsSchema,
        body: UpdateBookSchema,
        response: {
          200: BookResponseSchema,
          400: ErrorResponseSchema,
          404: ErrorResponseSchema,
          409: ErrorResponseSchema,
        },
      },
    },
    async (request) => updateBook(request.params.bookId, request.body),
  );

  app.delete(
    '/:bookId',
    {
      schema: {
        tags: TAGS,
        summary: 'Delete a book and its images (409 IN_COLLECTIONS while it sits in a collection, unless force=true)',
        params: BookParamsSchema,
        querystring: DeleteEntryQuerySchema,
        response: { 204: z.undefined(), 400: ErrorResponseSchema, 404: ErrorResponseSchema, 409: ErrorResponseSchema },
      },
    },
    async (request, reply) => {
      await deleteBook(request.params.bookId, request.query);

      return reply.code(204).send();
    },
  );
};
