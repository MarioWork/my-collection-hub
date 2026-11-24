// What other modules may import from entries (node-ts-api §3): the shapes every section's entries share (an image, a
// summary, the list query a section's list starts from) as zod schemas for their contracts, and their types.
// A section module (funkos, statues...) adds its own details on top.
import { z } from 'zod';
import { IdSchema } from '../../lib/ids.ts';
import { CopyFactsSchema } from '../collections/collections.type.ts';
import { PaginationQuerySchema } from '../../lib/pagination.ts';
import { BooleanQuerySchema, IdListQuerySchema } from '../../lib/queryParams.ts';
import { ENTRY_SORT_KEYS } from '../../lib/entryFilters.ts';
import { SectionSchema } from '../../lib/sections.ts';

export const ENTRY_NAME_MAX_LENGTH = 150;
export const ENTRY_SEARCH_MAX_LENGTH = 200;
// A new entry goes in at least one collection (ADR 0005) and in at most this many at once.
export const MAX_COLLECTIONS_PER_NEW_ENTRY = 50;

// How every section's list sorts (lib/entryFilters.ts). A section may add its own (Funko's number, a set's year).
export const ENTRY_SORT_FIELDS = ENTRY_SORT_KEYS;
export type EntrySortField = (typeof ENTRY_SORT_FIELDS)[number];

export const PrimaryImageSchema = z
  .object({
    smallUrl: z.string(),
    mediumUrl: z.string(),
    placeholder: z.string(),
    width: z.number().int(),
    height: z.number().int(),
  })
  .meta({ id: 'PrimaryImage' });

export const EntryImageResponseSchema = z
  .object({
    id: z.number().int(),
    url: z.string(),
    mediumUrl: z.string(),
    smallUrl: z.string(),
    placeholder: z.string(),
    width: z.number().int(),
    height: z.number().int(),
    sizeBytes: z.number().int(),
    position: z.number().int(),
    createdAt: z.iso.datetime(),
  })
  .meta({ id: 'EntryImage' });

// A category, maker, scale or collection an entry points at: its id and name.
export const NamedRefSchema = z.object({ id: z.number().int(), name: z.string() });

// Any entry, of any section, as items, search and recent adds show it: what every section has.
export const EntrySummarySchema = z
  .object({
    id: z.number().int(),
    section: SectionSchema,
    name: z.string(),
    category: NamedRefSchema.nullable(),
    primaryImage: PrimaryImageSchema.nullable(),
  })
  .meta({ id: 'EntrySummary' });

// The list query every section's list understands: `q` searches the shared fields (name, category, collection,
// tag) plus whatever the section adds; the ids narrow one field each, and hasTags / hasImages find what is missing.
// All are ANDed.
export const EntryListQuerySchema = PaginationQuerySchema.extend({
  // Absent: RELEVANCE while searching, NAME otherwise.
  sorting_fields: z.enum(ENTRY_SORT_FIELDS).optional(),
  q: z.string().trim().max(ENTRY_SEARCH_MAX_LENGTH).optional(),
  categoryId: IdListQuerySchema.optional(),
  collectionId: IdListQuerySchema.optional(),
  tagId: IdListQuerySchema.optional(),
  // false: none of its copies carries a tag; true: at least one does.
  hasTags: BooleanQuerySchema.optional(),
  hasImages: BooleanQuerySchema.optional(),
});

// Every section's create body: the collections the new entry's first copies go in, all of its section. An entry
// only exists while it has a copy, so at least one. Duplicates count once.
export const NewEntryCollectionIdsSchema = z
  .array(IdSchema)
  .min(1, 'Pick at least one collection')
  .max(MAX_COLLECTIONS_PER_NEW_ENTRY);

// Every section's create body: the facts each of its first copies gets (quantity, condition, price, tags...), as
// on `POST /collections/:id/items`. Left out, they are plain copies.
export const NewEntryCopiesSchema = CopyFactsSchema.optional();

// `force=true` removes the entry from every collection first; without it an entry in a collection answers 409.
export const DeleteEntryQuerySchema = z.object({
  force: BooleanQuerySchema.default(false),
});

export type PrimaryImageSummary = z.infer<typeof PrimaryImageSchema>;
export type EntryImageResponse = z.infer<typeof EntryImageResponseSchema>;
export type NamedRef = z.infer<typeof NamedRefSchema>;
export type EntrySummary = z.infer<typeof EntrySummarySchema>;
export type EntryListQuery = z.infer<typeof EntryListQuerySchema>;
export type DeleteEntryQuery = z.infer<typeof DeleteEntryQuerySchema>;

// What every section's create body has for its first copies.
export type NewEntryCopies = { collectionIds: number[]; copies?: z.infer<typeof NewEntryCopiesSchema> };

// What a section's list and detail embed for each entry: its first image and the collections it is in.
export type EntryExtras = { primaryImage: PrimaryImageSummary | null; collections: NamedRef[] };

// An entry with no image and in no collection.
export const NO_ENTRY_EXTRAS: EntryExtras = { primaryImage: null, collections: [] };
