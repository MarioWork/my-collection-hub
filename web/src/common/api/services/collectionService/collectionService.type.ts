import { object, type InferType } from 'yup';
import { collectionIsDefaultSchema, collectionNameSchema, collectionNotesSchema } from '@utils/collectionUtils';
import { sectionSchema } from '@utils/sectionUtils';

export const CreateCollectionSchema = object({
  section: sectionSchema,
  name: collectionNameSchema,
  notes: collectionNotesSchema,
  isDefault: collectionIsDefaultSchema,
});

// The section is fixed at creation.
export const UpdateCollectionSchema = CreateCollectionSchema.omit(['section']).partial();

export type CreateCollection = InferType<typeof CreateCollectionSchema>;
export type UpdateCollection = InferType<typeof UpdateCollectionSchema>;
