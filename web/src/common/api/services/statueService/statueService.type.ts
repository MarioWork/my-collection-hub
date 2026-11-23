import { object, type InferType } from 'yup';
import { entryNameSchema, optionalIdSchema } from '@utils/entryUtils';

// Only the name is required; the others are null when left empty (a patch clears them with null).
export const CreateStatueSchema = object({
  name: entryNameSchema,
  categoryId: optionalIdSchema,
  makerId: optionalIdSchema,
  scaleId: optionalIdSchema,
});

export const UpdateStatueSchema = CreateStatueSchema.partial();

export type CreateStatue = InferType<typeof CreateStatueSchema>;
export type UpdateStatue = InferType<typeof UpdateStatueSchema>;

export type DeleteStatueOptions = {
  // Removes the statue from every collection first; without it a statue in a collection answers 409.
  force?: boolean;
};
