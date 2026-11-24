// What other modules may import about an entry's section details (node-ts-api §3): each section's own facts of an
// entry, tagged with its section. A copy (collection items) and a search hit (suggest) carry them beside the entry's
// summary. Kept apart from entries.type.ts, which the section modules' own .type.ts files import: reading their value
// sets from there would make a cycle.
import { z } from 'zod';
import {
  BOOKS_SECTION,
  FUNKO_SECTION,
  GAMES_SECTION,
  LEGO_SECTION,
  MEDIA_SECTION,
  STATUES_SECTION,
} from '../../lib/sections.ts';
import { BOOK_FORMATS } from '../books/books.type.ts';
import { FUNKO_TYPES } from '../funkos/funkos.type.ts';
import { GAME_FORMATS } from '../games/games.type.ts';
import { MEDIA_FORMATS, MEDIA_TYPES } from '../media/media.type.ts';
import { NamedRefSchema } from './entries.type.ts';

const FunkoDetailsSchema = z.object({
  section: z.literal(FUNKO_SECTION),
  number: z.string(),
  type: z.enum(FUNKO_TYPES),
  series: NamedRefSchema,
  isChase: z.boolean(),
  exclusive: z.string(),
});

const StatueDetailsSchema = z.object({
  section: z.literal(STATUES_SECTION),
  maker: NamedRefSchema.nullable(),
  scale: NamedRefSchema.nullable(),
});

const BookDetailsSchema = z.object({
  section: z.literal(BOOKS_SECTION),
  author: NamedRefSchema.nullable(),
  series: NamedRefSchema.nullable(),
  format: z.enum(BOOK_FORMATS).nullable(),
  volumeNumber: z.number().int().nullable(),
});

const MediaDetailsSchema = z.object({
  section: z.literal(MEDIA_SECTION),
  type: z.enum(MEDIA_TYPES).nullable(),
  format: z.enum(MEDIA_FORMATS).nullable(),
  year: z.number().int().nullable(),
});

const GameDetailsSchema = z.object({
  section: z.literal(GAMES_SECTION),
  platform: NamedRefSchema.nullable(),
  format: z.enum(GAME_FORMATS).nullable(),
  year: z.number().int().nullable(),
});

const LegoDetailsSchema = z.object({
  section: z.literal(LEGO_SECTION),
  setNumber: z.string().nullable(),
  pieceCount: z.number().int().nullable(),
  year: z.number().int().nullable(),
});

export const EntryDetailsSchema = z
  .discriminatedUnion('section', [
    FunkoDetailsSchema,
    StatueDetailsSchema,
    BookDetailsSchema,
    MediaDetailsSchema,
    GameDetailsSchema,
    LegoDetailsSchema,
  ])
  .meta({ id: 'EntryDetails' });

export type EntryDetails = z.infer<typeof EntryDetailsSchema>;
