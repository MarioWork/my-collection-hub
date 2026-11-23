// Every funkos job's routes, under /funkos: the catalogue's funkos and deleting one. Their photos are an entry's
// (`/entries/:entryId/images`).
import type { FastifyPluginAsyncZod } from '@fastify/type-provider-zod';
import { basicsRoutes } from './basics/basics.route.ts';
import { removalRoutes } from './removal/removal.route.ts';

export const funkosRoutes: FastifyPluginAsyncZod = async (app) => {
  await app.register(basicsRoutes);
  await app.register(removalRoutes);
};
