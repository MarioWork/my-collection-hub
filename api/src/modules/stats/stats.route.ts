import type { FastifyPluginAsyncZod } from '@fastify/type-provider-zod';
import { ErrorResponseSchema } from '../../lib/errorHandler.ts';
import { StatsQuerySchema, StatsResponseSchema } from './stats.schema.ts';
import { getStats } from './stats.service.ts';

const TAGS = ['stats'];

export const statsRoutes: FastifyPluginAsyncZod = async (app) => {
  app.get(
    '/',
    {
      prefixTrailingSlash: 'no-slash',
      schema: {
        tags: TAGS,
        summary: "Totals for a section's home: its collections and the entries in them",
        querystring: StatsQuerySchema,
        response: { 200: StatsResponseSchema, 400: ErrorResponseSchema },
      },
    },
    async (request) => getStats(request.query.section),
  );
};
