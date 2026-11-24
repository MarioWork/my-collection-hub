import { z } from 'zod';
import {
  BOOKS_SECTION,
  FUNKO_SECTION,
  LEGO_SECTION,
  MEDIA_SECTION,
  SectionListQuerySchema,
  SectionSchema,
  STATUES_SECTION,
} from '../../lib/sections.ts';
import { BOOK_FORMATS } from '../books/books.type.ts';
import { NamedRefSchema, PrimaryImageSchema } from '../entries/entries.type.ts';
import { FUNKO_TYPES } from '../funkos/funkos.type.ts';
import { MEDIA_FORMATS, MEDIA_TYPES } from '../media/media.type.ts';

export const SUGGEST_QUERY_MAX_LENGTH = 100;
// How many entries of each section come back.
export const SUGGEST_ENTRY_LIMIT = 5;
export const SUGGEST_OTHER_LIMIT = 3;

export const SuggestQuerySchema = z.object({
  q: z.string().trim().min(1).max(SUGGEST_QUERY_MAX_LENGTH),
  // Which sections to search: the global search sends every live one.
  section: SectionListQuerySchema,
});

// A category, series, collection or tag, with the section it belongs to (so the web links to that section's page).
const NamedSchema = z.object({ id: z.number().int(), section: SectionSchema, name: z.string() });

// What every section's hit has: the entry summary's fields.
const SuggestEntryBaseSchema = z.object({
  id: z.number().int(),
  name: z.string(),
  category: NamedRefSchema.nullable(),
  primaryImage: PrimaryImageSchema.nullable(),
});

// Each section's hit with its own details, told apart by `section`.
const FunkoSuggestionSchema = SuggestEntryBaseSchema.extend({
  section: z.literal(FUNKO_SECTION),
  number: z.string(),
  type: z.enum(FUNKO_TYPES),
  isChase: z.boolean(),
  exclusive: z.string(),
  series: NamedRefSchema,
}).meta({ id: 'FunkoSuggestion' });

const StatueSuggestionSchema = SuggestEntryBaseSchema.extend({
  section: z.literal(STATUES_SECTION),
  maker: NamedRefSchema.nullable(),
  scale: NamedRefSchema.nullable(),
}).meta({ id: 'StatueSuggestion' });

const BookSuggestionSchema = SuggestEntryBaseSchema.extend({
  section: z.literal(BOOKS_SECTION),
  author: NamedRefSchema.nullable(),
  series: NamedRefSchema.nullable(),
  volumeNumber: z.number().int().nullable(),
  isbn: z.string().nullable(),
  format: z.enum(BOOK_FORMATS).nullable(),
}).meta({ id: 'BookSuggestion' });

const MediaTitleSuggestionSchema = SuggestEntryBaseSchema.extend({
  section: z.literal(MEDIA_SECTION),
  type: z.enum(MEDIA_TYPES).nullable(),
  format: z.enum(MEDIA_FORMATS).nullable(),
  platform: NamedRefSchema.nullable(),
  year: z.number().int().nullable(),
}).meta({ id: 'MediaTitleSuggestion' });

const LegoSetSuggestionSchema = SuggestEntryBaseSchema.extend({
  section: z.literal(LEGO_SECTION),
  setNumber: z.string().nullable(),
  year: z.number().int().nullable(),
}).meta({ id: 'LegoSetSuggestion' });

export const SuggestEntrySchema = z
  .discriminatedUnion('section', [
    FunkoSuggestionSchema,
    StatueSuggestionSchema,
    BookSuggestionSchema,
    MediaTitleSuggestionSchema,
    LegoSetSuggestionSchema,
  ])
  .meta({ id: 'SuggestEntry' });

export const SuggestResponseSchema = z
  .object({
    // Each requested section's first few entries found by that section's own list search (`?q=` on its list: name,
    // category, collection and tag, plus the section's own fields such as series, maker, author, ISBN, platform or
    // set number), section by section in the order asked for.
    entries: z.array(SuggestEntrySchema),
    categories: z.array(NamedSchema),
    series: z.array(NamedSchema),
    collections: z.array(NamedSchema),
    tags: z.array(NamedSchema),
  })
  .meta({ id: 'Suggest' });

export type SuggestQuery = z.infer<typeof SuggestQuerySchema>;
export type SuggestEntry = z.infer<typeof SuggestEntrySchema>;
export type SuggestResponse = z.infer<typeof SuggestResponseSchema>;
