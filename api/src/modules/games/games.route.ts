import type { FastifyPluginAsyncZod } from '@fastify/type-provider-zod';
import { z } from 'zod';
import { ErrorResponseSchema } from '../../lib/errorHandler.ts';
import { DeleteEntryQuerySchema } from '../entries/entries.type.ts';
import {
  CreateGameSchema,
  GameDetailResponseSchema,
  GameListResponseSchema,
  GameParamsSchema,
  GameResponseSchema,
  ListGamesQuerySchema,
  UpdateGameSchema,
} from './games.schema.ts';
import { addGame, deleteGame, getGame, getGames, updateGame } from './games.service.ts';

const TAGS = ['games'];

// The Games section's one job, under /games: its games. A game's images are an entry's
// (`/entries/:entryId/images`), its copies are collection items, its genre is its category, and its platform is a
// managed list (/platforms).

export const gamesRoutes: FastifyPluginAsyncZod = async (app) => {
  app.get(
    '/',
    {
      prefixTrailingSlash: 'no-slash',
      schema: {
        tags: TAGS,
        summary: 'List and search games (q searches name, genre, platform, collection and tag)',
        querystring: ListGamesQuerySchema,
        response: { 200: GameListResponseSchema, 400: ErrorResponseSchema },
      },
    },
    async (request) => getGames(request.query),
  );

  app.get(
    '/:gameId',
    {
      schema: {
        tags: TAGS,
        summary: 'Get a game with all its images',
        params: GameParamsSchema,
        response: { 200: GameDetailResponseSchema, 400: ErrorResponseSchema, 404: ErrorResponseSchema },
      },
    },
    async (request) => getGame(request.params.gameId),
  );

  app.post(
    '/',
    {
      prefixTrailingSlash: 'no-slash',
      schema: {
        tags: TAGS,
        summary: 'Create a game (only the name is required)',
        body: CreateGameSchema,
        response: { 201: GameResponseSchema, 400: ErrorResponseSchema },
      },
    },
    async (request, reply) => {
      const game = await addGame(request.body);

      return reply.code(201).send(game);
    },
  );

  app.patch(
    '/:gameId',
    {
      schema: {
        tags: TAGS,
        summary: 'Update a game (null clears an optional field)',
        params: GameParamsSchema,
        body: UpdateGameSchema,
        response: { 200: GameResponseSchema, 400: ErrorResponseSchema, 404: ErrorResponseSchema },
      },
    },
    async (request) => updateGame(request.params.gameId, request.body),
  );

  app.delete(
    '/:gameId',
    {
      schema: {
        tags: TAGS,
        summary: 'Delete a game and its images (409 IN_COLLECTIONS while it sits in a collection, unless force=true)',
        params: GameParamsSchema,
        querystring: DeleteEntryQuerySchema,
        response: { 204: z.undefined(), 400: ErrorResponseSchema, 404: ErrorResponseSchema, 409: ErrorResponseSchema },
      },
    },
    async (request, reply) => {
      await deleteGame(request.params.gameId, request.query);

      return reply.code(204).send();
    },
  );
};
