import { z } from 'zod';
import { IdSchema } from '../../../lib/ids.ts';
import { PaginationQuerySchema, paginatedResponseSchema } from '../../../lib/pagination.ts';
import { BooleanQuerySchema, ContainsQuerySchema, IdListQuerySchema } from '../../../lib/queryParams.ts';
import { FUNKO_TYPES, FunkoSummarySchema } from '../funkos.type.ts';
import { BARCODE_PATTERN, normalizeBarcode } from './basics.barcode.ts';
import {
  EntryImageResponseSchema,
  NewEntryCollectionIdsSchema,
  NewEntryCopiesSchema,
} from '../../entries/entries.type.ts';

export const FUNKO_NAME_MAX_LENGTH = 150;
export const FUNKO_NUMBER_MAX_LENGTH = 20;
export const FUNKO_EXCLUSIVE_MAX_LENGTH = 100;
export const SEARCH_QUERY_MAX_LENGTH = 200;
export const FUNKO_BARCODE_INPUT_MAX_LENGTH = 30;

export const FUNKO_SORT_FIELDS = ['RELEVANCE', 'NAME', 'NUMBER', 'CREATION_DATE', 'CATEGORY', 'SERIES'] as const;
export type FunkoSortField = (typeof FUNKO_SORT_FIELDS)[number];

export const FUNKO_MATCH_FIELDS = [
  'ID',
  'NAME',
  'NUMBER',
  'EXCLUSIVE',
  'BARCODE',
  'CATEGORY',
  'SERIES',
  'TAG',
  'COLLECTION',
] as const;
export type FunkoMatchField = (typeof FUNKO_MATCH_FIELDS)[number];

function isEmptyOrBarcode(value: string): boolean {
  return value === '' || BARCODE_PATTERN.test(value);
}

function toBarcodeOrNull(value: string): string | null {
  return value === '' ? null : value;
}

// Typed with or without spaces and hyphens, stored without them (basics.barcode.ts). An empty one is no barcode.
const BarcodeSchema = z
  .string()
  .max(FUNKO_BARCODE_INPUT_MAX_LENGTH)
  .transform(normalizeBarcode)
  .refine(isEmptyOrBarcode, 'A barcode is 8 to 14 digits')
  .transform(toBarcodeOrNull);

export const CreateFunkoSchema = z.strictObject({
  name: z.string().trim().min(1).max(FUNKO_NAME_MAX_LENGTH),
  number: z.string().trim().min(1).max(FUNKO_NUMBER_MAX_LENGTH),
  type: z.enum(FUNKO_TYPES).optional(),
  categoryId: IdSchema,
  // Required: every funko has a series. A patch may move it to another one, never clear it.
  seriesId: IdSchema,
  isChase: z.boolean().optional(),
  exclusive: z.string().trim().max(FUNKO_EXCLUSIVE_MAX_LENGTH).optional(),
  barcode: BarcodeSchema.nullable().optional(),
  collectionIds: NewEntryCollectionIdsSchema,
  copies: NewEntryCopiesSchema,
});

// Its copies change through collection items, never here.
export const UpdateFunkoSchema = CreateFunkoSchema.omit({ collectionIds: true, copies: true }).partial();

// `q` searches every field; the named params each tighten one field. All are ANDed.
export const ListFunkosQuerySchema = PaginationQuerySchema.extend({
  sorting_fields: z.enum(FUNKO_SORT_FIELDS).optional(),
  q: z.string().trim().max(SEARCH_QUERY_MAX_LENGTH).optional(),
  name: ContainsQuerySchema,
  number: z.string().trim().min(1).max(FUNKO_NUMBER_MAX_LENGTH).optional(),
  exclusive: ContainsQuerySchema,
  type: z.enum(FUNKO_TYPES).optional(),
  isChase: BooleanQuerySchema.optional(),
  categoryId: IdListQuerySchema.optional(),
  category: ContainsQuerySchema,
  seriesId: IdListQuerySchema.optional(),
  series: ContainsQuerySchema,
  tagId: IdListQuerySchema.optional(),
  tag: ContainsQuerySchema,
  collectionId: IdListQuerySchema.optional(),
  collection: ContainsQuerySchema,
  notInCollectionId: IdListQuerySchema.optional(),
  // false: none of its items carries a tag.
  hasTags: BooleanQuerySchema.optional(),
  hasImages: BooleanQuerySchema.optional(),
});

export const CollectionSummarySchema = z.object({ id: z.number().int(), name: z.string() });

export const FunkoResponseSchema = FunkoSummarySchema.extend({
  barcode: z.string().nullable(),
  collections: z.array(CollectionSummarySchema),
  // Present only on a `q` search: which fields the query words hit.
  matchedOn: z.array(z.enum(FUNKO_MATCH_FIELDS)).optional(),
  createdAt: z.iso.datetime(),
  updatedAt: z.iso.datetime(),
}).meta({ id: 'Funko' });

export const FunkoDetailResponseSchema = FunkoResponseSchema.extend({
  images: z.array(EntryImageResponseSchema),
}).meta({ id: 'FunkoDetail' });

export const FunkoListResponseSchema = paginatedResponseSchema(FunkoResponseSchema);

export type CreateFunko = z.infer<typeof CreateFunkoSchema>;
export type UpdateFunko = z.infer<typeof UpdateFunkoSchema>;
export type ListFunkosQuery = z.infer<typeof ListFunkosQuerySchema>;
export type FunkoResponse = z.infer<typeof FunkoResponseSchema>;
export type FunkoDetailResponse = z.infer<typeof FunkoDetailResponseSchema>;
export type FunkoListResponse = z.infer<typeof FunkoListResponseSchema>;
