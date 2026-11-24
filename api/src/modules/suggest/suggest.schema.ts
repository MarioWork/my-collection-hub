import { z } from 'zod';
import { SectionListQuerySchema, SectionSchema } from '../../lib/sections.ts';
import { EntryDetailsSchema } from '../entries/entries.details.type.ts';
import { EntrySummarySchema } from '../entries/entries.type.ts';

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

// An entry hit: its summary and its section's details, as a collection item carries its entry.
export const SuggestEntrySchema = EntrySummarySchema.extend({ details: EntryDetailsSchema }).meta({
  id: 'SuggestEntry',
});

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
