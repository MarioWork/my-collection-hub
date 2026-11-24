// Every collections job's routes, under /collections: the user's collections and the items in each. There is no
// list of items across collections: a section's own list (GET /funkos, /statues...) filters by collection.
import type { FastifyPluginAsyncZod } from '@fastify/type-provider-zod';
import { basicsRoutes } from './basics/basics.route.ts';
import { collectionItemsRoutes } from './items/items.route.ts';

const ITEMS_PREFIX = '/:collectionId/items';

export const collectionsRoutes: FastifyPluginAsyncZod = async (app) => {
  await app.register(basicsRoutes);
  await app.register(collectionItemsRoutes, { prefix: ITEMS_PREFIX });
};
