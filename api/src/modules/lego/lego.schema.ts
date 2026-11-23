import { z } from 'zod';
import { IdParamSchema, IdSchema } from '../../lib/ids.ts';
import { paginatedResponseSchema } from '../../lib/pagination.ts';
import {
  ENTRY_NAME_MAX_LENGTH,
  EntryImageResponseSchema,
  EntryListQuerySchema,
  NamedRefSchema,
  PrimaryImageSchema,
} from '../entries/entries.type.ts';

// The set number as printed on the box: "75192", "10294-1". Text, so a suffix or a leading zero stays as typed.
export const SET_NUMBER_MAX_LENGTH = 20;

// The first LEGO bricks and a far future; the migration's `lego_details_year_chk` holds the same range.
export const LEGO_YEAR_MIN = 1949;
export const LEGO_YEAR_MAX = 2100;

// Far above the biggest set ever sold; a typo guard, not a rule.
export const PIECE_COUNT_MAX = 100_000;

// How the Lego catalogue sorts: the shared two, plus its own.
export const LEGO_SORT_FIELDS = ['NAME', 'CREATION_DATE', 'SET_NUMBER', 'YEAR'] as const;
export type LegoSortField = (typeof LEGO_SORT_FIELDS)[number];

export const LegoSetParamsSchema = z.object({
  setId: IdParamSchema,
});

// Only the name is required. null clears an optional field on a patch.
export const CreateLegoSetSchema = z.strictObject({
  name: z.string().trim().min(1).max(ENTRY_NAME_MAX_LENGTH),
  categoryId: IdSchema.nullable().optional(),
  setNumber: z.string().trim().min(1).max(SET_NUMBER_MAX_LENGTH).nullable().optional(),
  pieceCount: z.number().int().min(1).max(PIECE_COUNT_MAX).nullable().optional(),
  year: z.number().int().min(LEGO_YEAR_MIN).max(LEGO_YEAR_MAX).nullable().optional(),
});

export const UpdateLegoSetSchema = CreateLegoSetSchema.partial();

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
