import { z } from 'zod';
import { IdParamSchema, IdSchema } from '../../lib/ids.ts';
import { paginatedResponseSchema } from '../../lib/pagination.ts';
import { IdListQuerySchema } from '../../lib/queryParams.ts';
import {
  ENTRY_NAME_MAX_LENGTH,
  NewEntryCollectionIdsSchema,
  NewEntryCopiesSchema,
  EntryImageResponseSchema,
  EntryListQuerySchema,
  NamedRefSchema,
  PrimaryImageSchema,
} from '../entries/entries.type.ts';

export const StatueParamsSchema = z.object({
  statueId: IdParamSchema,
});

// Only the name is required. null clears an optional field on a patch.
export const CreateStatueSchema = z.strictObject({
  name: z.string().trim().min(1).max(ENTRY_NAME_MAX_LENGTH),
  collectionIds: NewEntryCollectionIdsSchema,
  copies: NewEntryCopiesSchema,
  categoryId: IdSchema.nullable().optional(),
  makerId: IdSchema.nullable().optional(),
  scaleId: IdSchema.nullable().optional(),
});

// Its copies change through collection items, never here.
export const UpdateStatueSchema = CreateStatueSchema.omit({ collectionIds: true, copies: true }).partial();

// The shared entry filters, plus the statue's own.
export const ListStatuesQuerySchema = EntryListQuerySchema.extend({
  makerId: IdListQuerySchema.optional(),
  scaleId: IdListQuerySchema.optional(),
});

export const StatueResponseSchema = z
  .object({
    id: z.number().int(),
    name: z.string(),
    category: NamedRefSchema.nullable(),
    maker: NamedRefSchema.nullable(),
    scale: NamedRefSchema.nullable(),
    primaryImage: PrimaryImageSchema.nullable(),
    collections: z.array(NamedRefSchema),
    createdAt: z.iso.datetime(),
    updatedAt: z.iso.datetime(),
  })
  .meta({ id: 'Statue' });

export const StatueDetailResponseSchema = StatueResponseSchema.extend({
  images: z.array(EntryImageResponseSchema),
}).meta({ id: 'StatueDetail' });

export const StatueListResponseSchema = paginatedResponseSchema(StatueResponseSchema);

export type CreateStatue = z.infer<typeof CreateStatueSchema>;
export type UpdateStatue = z.infer<typeof UpdateStatueSchema>;
export type ListStatuesQuery = z.infer<typeof ListStatuesQuerySchema>;
export type StatueResponse = z.infer<typeof StatueResponseSchema>;
export type StatueDetailResponse = z.infer<typeof StatueDetailResponseSchema>;
export type StatueListResponse = z.infer<typeof StatueListResponseSchema>;
