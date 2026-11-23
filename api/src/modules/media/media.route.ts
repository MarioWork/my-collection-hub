import type { FastifyPluginAsyncZod } from '@fastify/type-provider-zod';
import { z } from 'zod';
import { ErrorResponseSchema } from '../../lib/errorHandler.ts';
import { DeleteEntryQuerySchema } from '../entries/entries.type.ts';
import {
  CreateMediaTitleSchema,
  ListMediaTitlesQuerySchema,
  MediaTitleDetailResponseSchema,
  MediaTitleListResponseSchema,
  MediaTitleParamsSchema,
  MediaTitleResponseSchema,
  UpdateMediaTitleSchema,
} from './media.schema.ts';
import { addMediaTitle, deleteMediaTitle, getMediaTitle, getMediaTitles, updateMediaTitle } from './media.service.ts';

const TAGS = ['media'];

// The Media section's one job, under /media: its titles (films, series, games, music). A title's images are an
// entry's (`/entries/:entryId/images`), its copies are collection items, and its platform is a managed list
// (/platforms).

export const mediaRoutes: FastifyPluginAsyncZod = async (app) => {
  app.get(
    '/',
    {
      prefixTrailingSlash: 'no-slash',
      schema: {
        tags: TAGS,
        summary: 'List and search titles (q searches name, category, platform, collection and tag)',
        querystring: ListMediaTitlesQuerySchema,
        response: { 200: MediaTitleListResponseSchema, 400: ErrorResponseSchema },
      },
    },
    async (request) => getMediaTitles(request.query),
  );

  app.get(
    '/:titleId',
    {
      schema: {
        tags: TAGS,
        summary: 'Get a title with all its images',
        params: MediaTitleParamsSchema,
        response: { 200: MediaTitleDetailResponseSchema, 400: ErrorResponseSchema, 404: ErrorResponseSchema },
      },
    },
    async (request) => getMediaTitle(request.params.titleId),
  );

  app.post(
    '/',
    {
      prefixTrailingSlash: 'no-slash',
      schema: {
        tags: TAGS,
        summary: 'Create a title (only the name is required)',
        body: CreateMediaTitleSchema,
        response: { 201: MediaTitleResponseSchema, 400: ErrorResponseSchema },
      },
    },
    async (request, reply) => {
      const title = await addMediaTitle(request.body);

      return reply.code(201).send(title);
    },
  );

  app.patch(
    '/:titleId',
    {
      schema: {
        tags: TAGS,
        summary: 'Update a title (null clears an optional field)',
        params: MediaTitleParamsSchema,
        body: UpdateMediaTitleSchema,
        response: { 200: MediaTitleResponseSchema, 400: ErrorResponseSchema, 404: ErrorResponseSchema },
      },
    },
    async (request) => updateMediaTitle(request.params.titleId, request.body),
  );

  app.delete(
    '/:titleId',
    {
      schema: {
        tags: TAGS,
        summary: 'Delete a title and its images (409 IN_COLLECTIONS while it sits in a collection, unless force=true)',
        params: MediaTitleParamsSchema,
        querystring: DeleteEntryQuerySchema,
        response: { 204: z.undefined(), 400: ErrorResponseSchema, 404: ErrorResponseSchema, 409: ErrorResponseSchema },
      },
    },
    async (request, reply) => {
      await deleteMediaTitle(request.params.titleId, request.query);

      return reply.code(204).send();
    },
  );
};
