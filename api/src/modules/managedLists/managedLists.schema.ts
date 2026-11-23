import { z } from 'zod';
import { IdParamSchema } from '../../lib/ids.ts';
import { PaginationQuerySchema, paginatedResponseSchema } from '../../lib/pagination.ts';
import { ContainsQuerySchema } from '../../lib/queryParams.ts';
import { SectionSchema } from '../../lib/sections.ts';

export const MANAGED_VALUE_NAME_MAX_LENGTH = 100;

export const MANAGED_VALUE_SORT_FIELDS = ['NAME', 'CREATION_DATE'] as const;
export type ManagedValueSortField = (typeof MANAGED_VALUE_SORT_FIELDS)[number];

export const ManagedValueParamsSchema = z.object({
  valueId: IdParamSchema,
});

// A new list has no Funko-era callers, so the section is always named.
export const CreateManagedValueSchema = z.strictObject({
  section: SectionSchema,
  name: z.string().trim().min(1).max(MANAGED_VALUE_NAME_MAX_LENGTH),
});

// The section is fixed at creation: a value never moves to another section.
export const UpdateManagedValueSchema = CreateManagedValueSchema.omit({ section: true }).partial();

export const ListManagedValuesQuerySchema = PaginationQuerySchema.extend({
  section: SectionSchema,
  sorting_fields: z.enum(MANAGED_VALUE_SORT_FIELDS).default('NAME'),
  name: ContainsQuerySchema,
});

export const ManagedValueResponseSchema = z
  .object({
    id: z.number().int(),
    section: SectionSchema,
    name: z.string(),
    // How many entries use it; a value in use cannot be deleted.
    entryCount: z.number().int(),
    createdAt: z.iso.datetime(),
    updatedAt: z.iso.datetime(),
  })
  .meta({ id: 'ManagedValue' });

export const ManagedValueListResponseSchema = paginatedResponseSchema(ManagedValueResponseSchema);

export type CreateManagedValue = z.infer<typeof CreateManagedValueSchema>;
export type UpdateManagedValue = z.infer<typeof UpdateManagedValueSchema>;
export type ListManagedValuesQuery = z.infer<typeof ListManagedValuesQuerySchema>;
export type ManagedValueResponse = z.infer<typeof ManagedValueResponseSchema>;
export type ManagedValueListResponse = z.infer<typeof ManagedValueListResponseSchema>;
