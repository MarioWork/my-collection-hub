import type { FastifyPluginAsyncZod } from '@fastify/type-provider-zod';
import { z } from 'zod';
import { ErrorResponseSchema } from '../../../lib/errorHandler.ts';
import {
  DeleteCollectionQuerySchema,
  CollectionListResponseSchema,
  CollectionParamsSchema,
  CollectionResponseSchema,
  CreateCollectionSchema,
  ListCollectionsQuerySchema,
  UpdateCollectionSchema,
} from './basics.schema.ts';
import { addCollection, deleteCollection, getCollection, getCollections, updateCollection } from './basics.service.ts';

const TAGS = ['collections'];

export const basicsRoutes: FastifyPluginAsyncZod = async (app) => {
  app.get(
    '/',
    {
      prefixTrailingSlash: 'no-slash',
      schema: {
        tags: TAGS,
        summary: 'List collections',
        querystring: ListCollectionsQuerySchema,
        response: { 200: CollectionListResponseSchema, 400: ErrorResponseSchema },
      },
    },
    async (request) => getCollections(request.query),
  );

  app.get(
    '/:collectionId',
    {
      schema: {
        tags: TAGS,
        summary: 'Get a collection',
        params: CollectionParamsSchema,
        response: { 200: CollectionResponseSchema, 400: ErrorResponseSchema, 404: ErrorResponseSchema },
      },
    },
    async (request) => getCollection(request.params.collectionId),
  );

  app.post(
    '/',
    {
      prefixTrailingSlash: 'no-slash',
      schema: {
        tags: TAGS,
        summary: 'Create a collection',
        body: CreateCollectionSchema,
        response: { 201: CollectionResponseSchema, 400: ErrorResponseSchema, 409: ErrorResponseSchema },
      },
    },
    async (request, reply) => {
      const collection = await addCollection(request.body);

      return reply.code(201).send(collection);
    },
  );

  app.patch(
    '/:collectionId',
    {
      schema: {
        tags: TAGS,
        summary: 'Update a collection (isDefault: true moves the default here)',
        params: CollectionParamsSchema,
        body: UpdateCollectionSchema,
        response: {
          200: CollectionResponseSchema,
          400: ErrorResponseSchema,
          404: ErrorResponseSchema,
          409: ErrorResponseSchema,
        },
      },
    },
    async (request) => updateCollection(request.params.collectionId, request.body),
  );

  app.delete(
    '/:collectionId',
    {
      schema: {
        tags: TAGS,
        summary:
          "Delete a collection and its items (409 BUILT_IN_COLLECTION for an Owned or Wishlist; 409 for the default one; 409 LAST_COPY while it holds an entry's only copy, unless force=true deletes those entries too)",
        params: CollectionParamsSchema,
        querystring: DeleteCollectionQuerySchema,
        response: { 204: z.undefined(), 400: ErrorResponseSchema, 404: ErrorResponseSchema, 409: ErrorResponseSchema },
      },
    },
    async (request, reply) => {
      await deleteCollection(request.params.collectionId, request.query);

      return reply.code(204).send();
    },
  );
};
