import type { FastifyPluginAsyncZod } from '@fastify/type-provider-zod';
import { z } from 'zod';
import { ErrorResponseSchema } from '../../../lib/errorHandler.ts';
import { FunkoParamsSchema } from '../funkos.schema.ts';
import { DeleteFunkoQuerySchema } from './removal.schema.ts';
import { deleteFunko } from './removal.service.ts';

const TAGS = ['funkos'];

export const removalRoutes: FastifyPluginAsyncZod = async (app) => {
  app.delete(
    '/:funkoId',
    {
      schema: {
        tags: TAGS,
        summary: 'Delete a funko and its images (409 IN_COLLECTIONS while it sits in a collection, unless force=true)',
        params: FunkoParamsSchema,
        querystring: DeleteFunkoQuerySchema,
        response: {
          204: z.undefined(),
          404: ErrorResponseSchema,
          409: ErrorResponseSchema,
        },
      },
    },
    async (request, reply) => {
      await deleteFunko(request.params.funkoId, request.query);

      return reply.code(204).send();
    },
  );
};
