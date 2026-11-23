import { z } from 'zod';
import { SectionListQuerySchema, SectionSchema } from '../../lib/sections.ts';
import { EntrySummarySchema } from '../entries/entries.type.ts';
import { FunkoSummarySchema } from '../funkos/funkos.type.ts';

export const SUGGEST_QUERY_MAX_LENGTH = 100;
export const SUGGEST_FUNKO_LIMIT = 5;
export const SUGGEST_ENTRY_LIMIT = 5;
export const SUGGEST_OTHER_LIMIT = 3;

export const SuggestQuerySchema = z.object({
  q: z.string().trim().min(1).max(SUGGEST_QUERY_MAX_LENGTH),
  // Which sections to search: the global search sends every live one. Funkos come back only when Funko is among them;
  // the other sections' entries come back as `entries`.
  section: SectionListQuerySchema,
});

// A category, series, collection or tag, with the section it belongs to (so the web links to that section's page).
const NamedSchema = z.object({ id: z.number().int(), section: SectionSchema, name: z.string() });

export const SuggestResponseSchema = z
  .object({
    funkos: z.array(FunkoSummarySchema),
    // Entries of the other requested sections whose name or category matches every word.
    entries: z.array(EntrySummarySchema),
    categories: z.array(NamedSchema),
    series: z.array(NamedSchema),
    collections: z.array(NamedSchema),
    tags: z.array(NamedSchema),
  })
  .meta({ id: 'Suggest' });

export type SuggestQuery = z.infer<typeof SuggestQuerySchema>;
export type SuggestResponse = z.infer<typeof SuggestResponseSchema>;
