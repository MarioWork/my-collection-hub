// Every statues job's routes, under /statues. A statue's photos are an entry's (`/entries/:entryId/images`), its
// copies are collection items, and its maker and scale are managed lists (/makers, /scales).
import type { FastifyPluginAsyncZod } from '@fastify/type-provider-zod';
import { basicsRoutes } from './basics/basics.route.ts';

export const statuesRoutes: FastifyPluginAsyncZod = async (app) => {
  await app.register(basicsRoutes);
};
