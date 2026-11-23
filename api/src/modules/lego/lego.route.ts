import type { FastifyPluginAsyncZod } from '@fastify/type-provider-zod';
import { z } from 'zod';
import { ErrorResponseSchema } from '../../lib/errorHandler.ts';
import { DeleteEntryQuerySchema } from '../entries/entries.type.ts';
import {
  CreateLegoSetSchema,
  LegoSetDetailResponseSchema,
  LegoSetListResponseSchema,
  LegoSetParamsSchema,
  LegoSetResponseSchema,
  ListLegoSetsQuerySchema,
  UpdateLegoSetSchema,
} from './lego.schema.ts';
import { addLegoSet, deleteLegoSet, getLegoSet, getLegoSets, updateLegoSet } from './lego.service.ts';

const TAGS = ['lego'];

// The Lego section's one job, under /lego. A set's images are an entry's (`/entries/:entryId/images`), its copies are
// collection items, and its theme is a category of the section (/categories?section=LEGO).

export const legoRoutes: FastifyPluginAsyncZod = async (app) => {
  app.get(
    '/',
    {
      prefixTrailingSlash: 'no-slash',
      schema: {
        tags: TAGS,
        summary: 'List and search Lego sets (q searches name, theme, set number, collection and tag)',
        querystring: ListLegoSetsQuerySchema,
        response: { 200: LegoSetListResponseSchema, 400: ErrorResponseSchema },
      },
    },
    async (request) => getLegoSets(request.query),
  );

  app.get(
    '/:setId',
    {
      schema: {
        tags: TAGS,
        summary: 'Get a Lego set with all its images',
        params: LegoSetParamsSchema,
        response: { 200: LegoSetDetailResponseSchema, 400: ErrorResponseSchema, 404: ErrorResponseSchema },
      },
    },
    async (request) => getLegoSet(request.params.setId),
  );

  app.post(
    '/',
    {
      prefixTrailingSlash: 'no-slash',
      schema: {
        tags: TAGS,
        summary: 'Create a Lego set (only the name is required; 409 when another set has the set number)',
        body: CreateLegoSetSchema,
        response: { 201: LegoSetResponseSchema, 400: ErrorResponseSchema, 409: ErrorResponseSchema },
      },
    },
    async (request, reply) => {
      const legoSet = await addLegoSet(request.body);

      return reply.code(201).send(legoSet);
    },
  );

  app.patch(
    '/:setId',
    {
      schema: {
        tags: TAGS,
        summary: 'Update a Lego set (null clears an optional field; 409 when another set has the set number)',
        params: LegoSetParamsSchema,
        body: UpdateLegoSetSchema,
        response: {
          200: LegoSetResponseSchema,
          400: ErrorResponseSchema,
          404: ErrorResponseSchema,
          409: ErrorResponseSchema,
        },
      },
    },
    async (request) => updateLegoSet(request.params.setId, request.body),
  );

  app.delete(
    '/:setId',
    {
      schema: {
        tags: TAGS,
        summary:
          'Delete a Lego set and its images (409 IN_COLLECTIONS while it sits in a collection, unless force=true)',
        params: LegoSetParamsSchema,
        querystring: DeleteEntryQuerySchema,
        response: { 204: z.undefined(), 400: ErrorResponseSchema, 404: ErrorResponseSchema, 409: ErrorResponseSchema },
      },
    },
    async (request, reply) => {
      await deleteLegoSet(request.params.setId, request.query);

      return reply.code(204).send();
    },
  );
};
