import { boolean, object, type InferType } from 'yup';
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

export const DeleteCollectionSchema = object({
  // Also deletes the entries whose only copy is in the collection (and their images); without it the API answers
  // 409 LAST_COPY while there are any.
  force: boolean().default(false),
});

export type DeleteCollectionOptions = InferType<typeof DeleteCollectionSchema>;
