// Every entries job's routes, under /entries: what any section's entry has the same way. For now, its photos.
import type { FastifyPluginAsyncZod } from '@fastify/type-provider-zod';
import { entryImagesRoutes } from './images/images.route.ts';

const IMAGES_PREFIX = '/:entryId/images';

export const entriesRoutes: FastifyPluginAsyncZod = async (app) => {
  await app.register(entryImagesRoutes, { prefix: IMAGES_PREFIX });
};
