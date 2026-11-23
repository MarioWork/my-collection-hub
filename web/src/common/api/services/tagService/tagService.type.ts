import { object, type InferType } from 'yup';
import { tagNameSchema, tagNotesSchema } from '@utils/tagUtils';
import { sectionSchema } from '@utils/sectionUtils';

export const CreateTagSchema = object({
  section: sectionSchema,
  name: tagNameSchema,
  notes: tagNotesSchema,
});

// The section is fixed at creation.
export const UpdateTagSchema = CreateTagSchema.omit(['section']).partial();

export type CreateTag = InferType<typeof CreateTagSchema>;
export type UpdateTag = InferType<typeof UpdateTagSchema>;
