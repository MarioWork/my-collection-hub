// Every managed list gets the same five routes under its own path (/makers, /scales): list, get, create, rename and
// delete (409 in words while entries use the value).
import type { FastifyPluginAsyncZod } from '@fastify/type-provider-zod';
import { z } from 'zod';
import { ErrorResponseSchema } from '../../lib/errorHandler.ts';
import { MANAGED_LIST_PATHS, MANAGED_LISTS, type ManagedList } from './managedLists.type.ts';
import {
  CreateManagedValueSchema,
  ListManagedValuesQuerySchema,
  ManagedValueListResponseSchema,
  ManagedValueParamsSchema,
  ManagedValueResponseSchema,
  UpdateManagedValueSchema,
} from './managedLists.schema.ts';
import {
  addManagedValue,
  deleteManagedValue,
  getManagedValue,
  getManagedValues,
  updateManagedValue,
} from './managedLists.service.ts';

type ManagedListRouteOptions = { list: ManagedList };

const TAGS = ['managed lists'];

const managedListRoutes: FastifyPluginAsyncZod<ManagedListRouteOptions> = async (app, { list }) => {
  const path = MANAGED_LIST_PATHS[list];

  app.get(
    '/',
    {
      prefixTrailingSlash: 'no-slash',
      schema: {
        tags: TAGS,
        summary: `List a section's ${path.slice(1)}`,
        querystring: ListManagedValuesQuerySchema,
        response: { 200: ManagedValueListResponseSchema, 400: ErrorResponseSchema },
      },
    },
    async (request) => getManagedValues(list, request.query),
  );

  app.get(
    '/:valueId',
    {
      schema: {
        tags: TAGS,
        summary: `Get one of ${path.slice(1)}`,
        params: ManagedValueParamsSchema,
        response: { 200: ManagedValueResponseSchema, 400: ErrorResponseSchema, 404: ErrorResponseSchema },
      },
    },
    async (request) => getManagedValue(list, request.params.valueId),
  );

  app.post(
    '/',
    {
      prefixTrailingSlash: 'no-slash',
      schema: {
        tags: TAGS,
        summary: `Add to ${path.slice(1)} (409 when the name is taken in the section)`,
        body: CreateManagedValueSchema,
        response: { 201: ManagedValueResponseSchema, 400: ErrorResponseSchema, 409: ErrorResponseSchema },
      },
    },
    async (request, reply) => {
      const value = await addManagedValue(list, request.body);

      return reply.code(201).send(value);
    },
  );

  app.patch(
    '/:valueId',
    {
      schema: {
        tags: TAGS,
        summary: `Rename one of ${path.slice(1)}`,
        params: ManagedValueParamsSchema,
        body: UpdateManagedValueSchema,
        response: {
          200: ManagedValueResponseSchema,
          400: ErrorResponseSchema,
          404: ErrorResponseSchema,
          409: ErrorResponseSchema,
        },
      },
    },
    async (request) => updateManagedValue(list, request.params.valueId, request.body),
  );

  app.delete(
    '/:valueId',
    {
      schema: {
        tags: TAGS,
        summary: `Delete one of ${path.slice(1)} (409 while entries use it)`,
        params: ManagedValueParamsSchema,
        response: { 204: z.undefined(), 400: ErrorResponseSchema, 404: ErrorResponseSchema, 409: ErrorResponseSchema },
      },
    },
    async (request, reply) => {
      await deleteManagedValue(list, request.params.valueId);

      return reply.code(204).send();
    },
  );
};

export const managedListsRoutes: FastifyPluginAsyncZod = async (app) => {
  for (const list of MANAGED_LISTS) {
    await app.register(managedListRoutes, { prefix: MANAGED_LIST_PATHS[list], list });
  }
};
