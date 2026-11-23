import { z } from 'zod';
import { IdParamSchema } from '../../lib/ids.ts';
import { PaginationQuerySchema, paginatedResponseSchema } from '../../lib/pagination.ts';
import { ContainsQuerySchema } from '../../lib/queryParams.ts';
import { SectionSchema, SectionWithDefaultSchema } from '../../lib/sections.ts';

export const CATEGORY_NAME_MAX_LENGTH = 100;

export const CATEGORY_SORT_FIELDS = ['NAME', 'CREATION_DATE'] as const;
export type CategorySortField = (typeof CATEGORY_SORT_FIELDS)[number];

export const CategoryParamsSchema = z.object({
  categoryId: IdParamSchema,
});

export const CreateCategorySchema = z.strictObject({
  section: SectionWithDefaultSchema,
  name: z.string().trim().min(1).max(CATEGORY_NAME_MAX_LENGTH),
});

// The section is fixed at creation: a category never moves to another section.
export const UpdateCategorySchema = CreateCategorySchema.omit({ section: true }).partial();

export const ListCategoriesQuerySchema = PaginationQuerySchema.extend({
  section: SectionWithDefaultSchema,
  sorting_fields: z.enum(CATEGORY_SORT_FIELDS).default('NAME'),
  name: ContainsQuerySchema,
});

export const CategoryResponseSchema = z
  .object({
    id: z.number().int(),
    section: SectionSchema,
    name: z.string(),
    entryCount: z.number().int(),
    createdAt: z.iso.datetime(),
    updatedAt: z.iso.datetime(),
  })
  .meta({ id: 'Category' });

export const CategoryListResponseSchema = paginatedResponseSchema(CategoryResponseSchema);

export type CreateCategory = z.infer<typeof CreateCategorySchema>;
export type UpdateCategory = z.infer<typeof UpdateCategorySchema>;
export type ListCategoriesQuery = z.infer<typeof ListCategoriesQuerySchema>;
export type CategoryResponse = z.infer<typeof CategoryResponseSchema>;
export type CategoryListResponse = z.infer<typeof CategoryListResponseSchema>;
