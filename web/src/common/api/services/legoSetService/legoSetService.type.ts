import { object, type InferType } from 'yup';
import { legoYearSchema, pieceCountSchema, setNumberSchema } from '@utils/legoSetUtils';
import { entryNameSchema, newEntryCollectionIdsSchema, optionalIdSchema } from '@utils/entryUtils';

// The set's own fields: what its form sends, and what a patch may change. Only the name is required; the others
// are null when left empty (a patch clears them with null).
export const LegoSetFieldsSchema = object({
  name: entryNameSchema,
  categoryId: optionalIdSchema,
  setNumber: setNumberSchema,
  pieceCount: pieceCountSchema,
  year: legoYearSchema,
});

// A new set also names the collections its first copies go in (at least one), saved with it in one go.
export const CreateLegoSetSchema = LegoSetFieldsSchema.shape({
  collectionIds: newEntryCollectionIdsSchema,
});

export const UpdateLegoSetSchema = LegoSetFieldsSchema.partial();

export type LegoSetFields = InferType<typeof LegoSetFieldsSchema>;
export type CreateLegoSet = InferType<typeof CreateLegoSetSchema>;
export type UpdateLegoSet = InferType<typeof UpdateLegoSetSchema>;

export type DeleteLegoSetOptions = {
  // Removes the set from every collection first; without it a set in a collection answers 409.
  force?: boolean;
};
