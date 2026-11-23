import { object, type InferType } from 'yup';
import {
  legoYearSchema,
  pieceCountSchema,
  setNumberSchema,
} from '@utils/legoSetUtils';
import { entryNameSchema, optionalIdSchema } from '@utils/entryUtils';

// Only the name is required; the others are null when left empty (a patch clears them with null).
export const CreateLegoSetSchema = object({
  name: entryNameSchema,
  categoryId: optionalIdSchema,
  setNumber: setNumberSchema,
  pieceCount: pieceCountSchema,
  year: legoYearSchema,
});

export const UpdateLegoSetSchema = CreateLegoSetSchema.partial();

export type CreateLegoSet = InferType<typeof CreateLegoSetSchema>;
export type UpdateLegoSet = InferType<typeof UpdateLegoSetSchema>;

export type DeleteLegoSetOptions = {
  // Removes the set from every collection first; without it a set in a collection answers 409.
  force?: boolean;
};
