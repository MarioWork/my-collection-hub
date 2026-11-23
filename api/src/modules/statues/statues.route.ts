import type { FastifyPluginAsyncZod } from '@fastify/type-provider-zod';
import { z } from 'zod';
import { ErrorResponseSchema } from '../../lib/errorHandler.ts';
import { DeleteEntryQuerySchema } from '../entries/entries.type.ts';
import {
  CreateStatueSchema,
  ListStatuesQuerySchema,
  StatueDetailResponseSchema,
  StatueListResponseSchema,
  StatueParamsSchema,
  StatueResponseSchema,
  UpdateStatueSchema,
} from './statues.schema.ts';
import { addStatue, deleteStatue, getStatue, getStatues, updateStatue } from './statues.service.ts';

const TAGS = ['statues'];

// The Statues section's one job, under /statues. A statue's photos are an entry's (`/entries/:entryId/images`), its
// copies are collection items, and its maker and scale are managed lists (/makers, /scales).

export const statuesRoutes: FastifyPluginAsyncZod = async (app) => {
  app.get(
    '/',
    {
      prefixTrailingSlash: 'no-slash',
      schema: {
        tags: TAGS,
        summary: 'List and search statues (q searches name, category, maker, scale, collection and tag)',
        querystring: ListStatuesQuerySchema,
        response: { 200: StatueListResponseSchema, 400: ErrorResponseSchema },
      },
    },
    async (request) => getStatues(request.query),
  );

  app.get(
    '/:statueId',
    {
      schema: {
        tags: TAGS,
        summary: 'Get a statue with all its images',
        params: StatueParamsSchema,
        response: { 200: StatueDetailResponseSchema, 400: ErrorResponseSchema, 404: ErrorResponseSchema },
      },
    },
    async (request) => getStatue(request.params.statueId),
  );

  app.post(
    '/',
    {
      prefixTrailingSlash: 'no-slash',
      schema: {
        tags: TAGS,
        summary: 'Create a statue (only the name is required)',
        body: CreateStatueSchema,
        response: { 201: StatueResponseSchema, 400: ErrorResponseSchema },
      },
    },
    async (request, reply) => {
      const statue = await addStatue(request.body);

      return reply.code(201).send(statue);
    },
  );

  app.patch(
    '/:statueId',
    {
      schema: {
        tags: TAGS,
        summary: 'Update a statue (null clears an optional field)',
        params: StatueParamsSchema,
        body: UpdateStatueSchema,
        response: { 200: StatueResponseSchema, 400: ErrorResponseSchema, 404: ErrorResponseSchema },
      },
    },
    async (request) => updateStatue(request.params.statueId, request.body),
  );

  app.delete(
    '/:statueId',
    {
      schema: {
        tags: TAGS,
        summary: 'Delete a statue and its images (409 IN_COLLECTIONS while it sits in a collection, unless force=true)',
        params: StatueParamsSchema,
        querystring: DeleteEntryQuerySchema,
        response: { 204: z.undefined(), 400: ErrorResponseSchema, 404: ErrorResponseSchema, 409: ErrorResponseSchema },
      },
    },
    async (request, reply) => {
      await deleteStatue(request.params.statueId, request.query);

      return reply.code(204).send();
    },
  );
};
