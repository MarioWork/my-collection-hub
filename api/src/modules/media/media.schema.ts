import { z } from 'zod';
import { IdParamSchema, IdSchema } from '../../lib/ids.ts';
import { paginatedResponseSchema } from '../../lib/pagination.ts';
import { enumListQuerySchema, IdListQuerySchema } from '../../lib/queryParams.ts';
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
import { MEDIA_FORMATS, MEDIA_TYPES, MEDIA_YEAR_MAX, MEDIA_YEAR_MIN } from './media.type.ts';

// The shared sorts, plus the release year (titles with no year last).
export const MEDIA_SORT_FIELDS = [...ENTRY_SORT_FIELDS, 'YEAR'] as const;
export type MediaSortField = (typeof MEDIA_SORT_FIELDS)[number];

export const MediaTitleParamsSchema = z.object({
  titleId: IdParamSchema,
});

// Only the name is required. null clears an optional field on a patch. The platform is meant for games, but any title
// may name one.
export const CreateMediaTitleSchema = z.strictObject({
  name: z.string().trim().min(1).max(ENTRY_NAME_MAX_LENGTH),
  collectionIds: NewEntryCollectionIdsSchema,
  copies: NewEntryCopiesSchema,
  categoryId: IdSchema.nullable().optional(),
  type: z.enum(MEDIA_TYPES).nullable().optional(),
  format: z.enum(MEDIA_FORMATS).nullable().optional(),
  platformId: IdSchema.nullable().optional(),
  year: z.number().int().min(MEDIA_YEAR_MIN).max(MEDIA_YEAR_MAX).nullable().optional(),
});

// Its copies change through collection items, never here.
export const UpdateMediaTitleSchema = CreateMediaTitleSchema.omit({ collectionIds: true, copies: true }).partial();

// The shared entry filters, plus the title's own.
export const ListMediaTitlesQuerySchema = EntryListQuerySchema.extend({
  sorting_fields: z.enum(MEDIA_SORT_FIELDS).default('NAME'),
  type: enumListQuerySchema(MEDIA_TYPES).optional(),
  format: enumListQuerySchema(MEDIA_FORMATS).optional(),
  platformId: IdListQuerySchema.optional(),
});

export const MediaTitleResponseSchema = z
  .object({
    id: z.number().int(),
    name: z.string(),
    category: NamedRefSchema.nullable(),
    type: z.enum(MEDIA_TYPES).nullable(),
    format: z.enum(MEDIA_FORMATS).nullable(),
    platform: NamedRefSchema.nullable(),
    year: z.number().int().nullable(),
    primaryImage: PrimaryImageSchema.nullable(),
    collections: z.array(NamedRefSchema),
    createdAt: z.iso.datetime(),
    updatedAt: z.iso.datetime(),
  })
  .meta({ id: 'MediaTitle' });

export const MediaTitleDetailResponseSchema = MediaTitleResponseSchema.extend({
  images: z.array(EntryImageResponseSchema),
}).meta({ id: 'MediaTitleDetail' });

export const MediaTitleListResponseSchema = paginatedResponseSchema(MediaTitleResponseSchema);

export type CreateMediaTitle = z.infer<typeof CreateMediaTitleSchema>;
export type UpdateMediaTitle = z.infer<typeof UpdateMediaTitleSchema>;
export type ListMediaTitlesQuery = z.infer<typeof ListMediaTitlesQuerySchema>;
export type MediaTitleResponse = z.infer<typeof MediaTitleResponseSchema>;
export type MediaTitleDetailResponse = z.infer<typeof MediaTitleDetailResponseSchema>;
export type MediaTitleListResponse = z.infer<typeof MediaTitleListResponseSchema>;
