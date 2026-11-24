import { object, type InferType } from 'yup';
import { entryNameSchema, newEntryCollectionIdsSchema, optionalIdSchema } from '@utils/entryUtils';

// The statue's own fields: what its form sends, and what a patch may change. Only the name is required; the others
// are null when left empty (a patch clears them with null).
export const StatueFieldsSchema = object({
  name: entryNameSchema,
  categoryId: optionalIdSchema,
  makerId: optionalIdSchema,
  scaleId: optionalIdSchema,
});

// A new statue also names the collections its first copies go in (at least one), saved with it in one go.
export const CreateStatueSchema = StatueFieldsSchema.shape({
  collectionIds: newEntryCollectionIdsSchema,
});

export const UpdateStatueSchema = StatueFieldsSchema.partial();

export type StatueFields = InferType<typeof StatueFieldsSchema>;
export type CreateStatue = InferType<typeof CreateStatueSchema>;
export type UpdateStatue = InferType<typeof UpdateStatueSchema>;

export type DeleteStatueOptions = {
  // Removes the statue from every collection first; without it a statue in a collection answers 409.
  force?: boolean;
};
