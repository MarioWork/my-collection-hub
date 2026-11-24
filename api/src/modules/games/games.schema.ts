import { z } from 'zod';
import { IdParamSchema, IdSchema } from '../../lib/ids.ts';
import { paginatedResponseSchema } from '../../lib/pagination.ts';
import { enumListQuerySchema, IdListQuerySchema } from '../../lib/queryParams.ts';
import {
  ENTRY_NAME_MAX_LENGTH,
  NewEntryCollectionIdsSchema,
  NewEntryCopiesSchema,
  ENTRY_SORT_FIELDS,
  EntryImageResponseSchema,
  EntryListQuerySchema,
  NamedRefSchema,
  PrimaryImageSchema,
} from '../entries/entries.type.ts';
import { GAME_FORMATS, GAME_YEAR_MAX, GAME_YEAR_MIN } from './games.type.ts';

// The shared sorts, plus the release year (games with no year last).
export const GAME_SORT_FIELDS = [...ENTRY_SORT_FIELDS, 'YEAR'] as const;
export type GameSortField = (typeof GAME_SORT_FIELDS)[number];

export const GameParamsSchema = z.object({
  gameId: IdParamSchema,
});

// Only the name is required. The category is the game's genre. null clears an optional field on a patch.
export const CreateGameSchema = z.strictObject({
  name: z.string().trim().min(1).max(ENTRY_NAME_MAX_LENGTH),
  collectionIds: NewEntryCollectionIdsSchema,
  copies: NewEntryCopiesSchema,
  categoryId: IdSchema.nullable().optional(),
  platformId: IdSchema.nullable().optional(),
  format: z.enum(GAME_FORMATS).nullable().optional(),
  year: z.number().int().min(GAME_YEAR_MIN).max(GAME_YEAR_MAX).nullable().optional(),
});

// Its copies change through collection items, never here.
export const UpdateGameSchema = CreateGameSchema.omit({ collectionIds: true, copies: true }).partial();

// The shared entry filters (the genre is the category), plus the game's own.
export const ListGamesQuerySchema = EntryListQuerySchema.extend({
  sorting_fields: z.enum(GAME_SORT_FIELDS).optional(),
  platformId: IdListQuerySchema.optional(),
  format: enumListQuerySchema(GAME_FORMATS).optional(),
});

export const GameResponseSchema = z
  .object({
    id: z.number().int(),
    name: z.string(),
    category: NamedRefSchema.nullable(),
    platform: NamedRefSchema.nullable(),
    format: z.enum(GAME_FORMATS).nullable(),
    year: z.number().int().nullable(),
    primaryImage: PrimaryImageSchema.nullable(),
    collections: z.array(NamedRefSchema),
    createdAt: z.iso.datetime(),
    updatedAt: z.iso.datetime(),
  })
  .meta({ id: 'Game' });

export const GameDetailResponseSchema = GameResponseSchema.extend({
  images: z.array(EntryImageResponseSchema),
}).meta({ id: 'GameDetail' });

export const GameListResponseSchema = paginatedResponseSchema(GameResponseSchema);

export type CreateGame = z.infer<typeof CreateGameSchema>;
export type UpdateGame = z.infer<typeof UpdateGameSchema>;
export type ListGamesQuery = z.infer<typeof ListGamesQuerySchema>;
export type GameResponse = z.infer<typeof GameResponseSchema>;
export type GameDetailResponse = z.infer<typeof GameDetailResponseSchema>;
export type GameListResponse = z.infer<typeof GameListResponseSchema>;
