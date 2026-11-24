import { z } from 'zod';
import { IdParamSchema, IdSchema } from '../../../lib/ids.ts';
import { PaginationQuerySchema, paginatedResponseSchema } from '../../../lib/pagination.ts';
import { ContainsQuerySchema, IdListQuerySchema, IsoDateSchema } from '../../../lib/queryParams.ts';
import { BOOK_FORMATS } from '../../books/books.type.ts';
import { EntrySummarySchema, NamedRefSchema } from '../../entries/entries.type.ts';
import { FUNKO_TYPES } from '../../funkos/funkos.type.ts';
import { MEDIA_FORMATS, MEDIA_TYPES } from '../../media/media.type.ts';
import { CopyFactsSchema, ITEM_CONDITIONS } from '../collections.type.ts';

export const ITEM_SORT_FIELDS = [
  'NAME',
  'NUMBER',
  'CREATION_DATE',
  'UPDATE_DATE',
  'PURCHASE_DATE',
  'PURCHASE_PRICE',
] as const;
export type ItemSortField = (typeof ITEM_SORT_FIELDS)[number];

// Only a funko has a number, so only a Funko collection's items sort by it.
export const FUNKO_ONLY_SORT_FIELD = 'NUMBER' satisfies ItemSortField;

// Each section's own facts of an entry, tagged with its section: what a copy's card shows beside the shared ones.
const FunkoDetailsSchema = z.object({
  section: z.literal('FUNKO'),
  number: z.string(),
  type: z.enum(FUNKO_TYPES),
  series: NamedRefSchema,
  isChase: z.boolean(),
  exclusive: z.string(),
});

const StatueDetailsSchema = z.object({
  section: z.literal('STATUES'),
  maker: NamedRefSchema.nullable(),
  scale: NamedRefSchema.nullable(),
});

const BookDetailsSchema = z.object({
  section: z.literal('BOOKS'),
  author: NamedRefSchema.nullable(),
  series: NamedRefSchema.nullable(),
  format: z.enum(BOOK_FORMATS).nullable(),
  volumeNumber: z.number().int().nullable(),
});

const MediaDetailsSchema = z.object({
  section: z.literal('MEDIA'),
  type: z.enum(MEDIA_TYPES).nullable(),
  format: z.enum(MEDIA_FORMATS).nullable(),
  platform: NamedRefSchema.nullable(),
  year: z.number().int().nullable(),
});

const LegoDetailsSchema = z.object({
  section: z.literal('LEGO'),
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
    LegoDetailsSchema,
  ])
  .meta({ id: 'EntryDetails' });

// Mounted under /collections/:collectionId/items.
export const CollectionItemsParamsSchema = z.object({
  collectionId: IdParamSchema,
});

export const CollectionItemParamsSchema = CollectionItemsParamsSchema.extend({
  itemId: IdParamSchema,
});

// The entry it is a copy of, of the collection's section, and the copy's facts.
export const CreateCollectionItemSchema = CopyFactsSchema.extend({
  entryId: IdSchema,
});

// A patch never changes the entry: delete the item and add another, or move it to a different collection.
export const UpdateCollectionItemSchema = CopyFactsSchema.partial();

export const MoveCollectionItemSchema = z.strictObject({
  toCollectionId: IdSchema,
});

export const ListCollectionItemsQuerySchema = PaginationQuerySchema.extend({
  sorting_fields: z.enum(ITEM_SORT_FIELDS).default('CREATION_DATE'),
  name: ContainsQuerySchema,
  entryId: IdListQuerySchema.optional(),
  tagId: IdListQuerySchema.optional(),
  categoryId: IdListQuerySchema.optional(),
  seriesId: IdListQuerySchema.optional(),
  condition: z.enum(ITEM_CONDITIONS).optional(),
  purchasedFrom: IsoDateSchema.optional(),
  purchasedTo: IsoDateSchema.optional(),
});

// What the repository filters by: the list's query plus the collection from the path.
export type ItemListFilters = ListCollectionItemsQuery & { collectionId: number[] };

export const CollectionItemResponseSchema = z
  .object({
    id: z.number().int(),
    collection: z.object({ id: z.number().int(), name: z.string() }),
    // What every section's entry has.
    entry: EntrySummarySchema,
    // Its section's own facts (a funko's number, a statue's maker...), tagged with the section.
    details: EntryDetailsSchema,
    quantity: z.number().int(),
    condition: z.enum(ITEM_CONDITIONS).nullable(),
    purchasePriceCents: z.number().int().nullable(),
    purchaseCurrency: z.string(),
    purchasedAt: z.string().nullable(),
    notes: z.string().nullable(),
    tags: z.array(z.object({ id: z.number().int(), name: z.string() })),
    createdAt: z.iso.datetime(),
    updatedAt: z.iso.datetime(),
  })
  .meta({ id: 'CollectionItem' });

export const CollectionItemListResponseSchema = paginatedResponseSchema(CollectionItemResponseSchema);

export type CreateCollectionItem = z.infer<typeof CreateCollectionItemSchema>;
export type UpdateCollectionItem = z.infer<typeof UpdateCollectionItemSchema>;
export type MoveCollectionItem = z.infer<typeof MoveCollectionItemSchema>;
export type ListCollectionItemsQuery = z.infer<typeof ListCollectionItemsQuerySchema>;
export type CollectionItemResponse = z.infer<typeof CollectionItemResponseSchema>;
export type EntryDetails = z.infer<typeof EntryDetailsSchema>;
export type CollectionItemListResponse = z.infer<typeof CollectionItemListResponseSchema>;
