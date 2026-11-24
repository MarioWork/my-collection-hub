import { z } from 'zod';
import { IdParamSchema, IdSchema } from '../../lib/ids.ts';
import { paginatedResponseSchema } from '../../lib/pagination.ts';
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
import {
  LEGO_PIECE_COUNT_MAX,
  LEGO_PIECE_COUNT_MIN,
  LEGO_SET_NUMBER_MAX_LENGTH,
  LEGO_YEAR_MAX,
  LEGO_YEAR_MIN,
} from './lego.type.ts';

// The shared sorts, plus the set number and the year (sets without one last).
export const LEGO_SORT_FIELDS = [...ENTRY_SORT_FIELDS, 'SET_NUMBER', 'YEAR'] as const;
export type LegoSortField = (typeof LEGO_SORT_FIELDS)[number];

export const LegoSetParamsSchema = z.object({
  setId: IdParamSchema,
});

// Only the name is required. null clears an optional field on a patch.
export const CreateLegoSetSchema = z.strictObject({
  name: z.string().trim().min(1).max(ENTRY_NAME_MAX_LENGTH),
  collectionIds: NewEntryCollectionIdsSchema,
  copies: NewEntryCopiesSchema,
  categoryId: IdSchema.nullable().optional(),
  setNumber: z.string().trim().min(1).max(LEGO_SET_NUMBER_MAX_LENGTH).nullable().optional(),
  pieceCount: z.number().int().min(LEGO_PIECE_COUNT_MIN).max(LEGO_PIECE_COUNT_MAX).nullable().optional(),
  year: z.number().int().min(LEGO_YEAR_MIN).max(LEGO_YEAR_MAX).nullable().optional(),
});

// Its copies change through collection items, never here.
export const UpdateLegoSetSchema = CreateLegoSetSchema.omit({ collectionIds: true, copies: true }).partial();

// The shared entry filters (category, collection, tag), with Lego's own sort fields.
export const ListLegoSetsQuerySchema = EntryListQuerySchema.extend({
  sorting_fields: z.enum(LEGO_SORT_FIELDS).default('NAME'),
});

export const LegoSetResponseSchema = z
  .object({
    id: z.number().int(),
    name: z.string(),
    category: NamedRefSchema.nullable(),
    setNumber: z.string().nullable(),
    pieceCount: z.number().int().nullable(),
    year: z.number().int().nullable(),
    primaryImage: PrimaryImageSchema.nullable(),
    collections: z.array(NamedRefSchema),
    createdAt: z.iso.datetime(),
    updatedAt: z.iso.datetime(),
  })
  .meta({ id: 'LegoSet' });

export const LegoSetDetailResponseSchema = LegoSetResponseSchema.extend({
  images: z.array(EntryImageResponseSchema),
}).meta({ id: 'LegoSetDetail' });

export const LegoSetListResponseSchema = paginatedResponseSchema(LegoSetResponseSchema);

export type CreateLegoSet = z.infer<typeof CreateLegoSetSchema>;
export type UpdateLegoSet = z.infer<typeof UpdateLegoSetSchema>;
export type ListLegoSetsQuery = z.infer<typeof ListLegoSetsQuerySchema>;
export type LegoSetResponse = z.infer<typeof LegoSetResponseSchema>;
export type LegoSetDetailResponse = z.infer<typeof LegoSetDetailResponseSchema>;
export type LegoSetListResponse = z.infer<typeof LegoSetListResponseSchema>;
