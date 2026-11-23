import { object, type InferType } from 'yup';
import { categoryNameSchema } from '@utils/categoryUtils';
import { sectionSchema } from '@utils/sectionUtils';

export const CreateCategorySchema = object({
  section: sectionSchema,
  name: categoryNameSchema,
});

// The section is fixed at creation.
export const UpdateCategorySchema = CreateCategorySchema.omit(['section']).partial();

export type CreateCategory = InferType<typeof CreateCategorySchema>;
export type UpdateCategory = InferType<typeof UpdateCategorySchema>;
