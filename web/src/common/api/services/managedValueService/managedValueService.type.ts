import { object, type InferType } from 'yup';
import { managedValueNameSchema } from '@utils/managedValueUtils';
import { sectionSchema } from '@utils/sectionUtils';

export const CreateManagedValueSchema = object({
  section: sectionSchema,
  name: managedValueNameSchema,
});

// The section is fixed at creation.
export const UpdateManagedValueSchema = CreateManagedValueSchema.omit(['section']).partial();

export type CreateManagedValue = InferType<typeof CreateManagedValueSchema>;
export type UpdateManagedValue = InferType<typeof UpdateManagedValueSchema>;
