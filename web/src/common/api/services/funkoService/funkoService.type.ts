import { object, type InferType } from 'yup';
import {
  funkoCategoryIdSchema,
  funkoSeriesIdSchema,
  funkoExclusiveSchema,
  funkoIsChaseSchema,
  funkoNumberSchema,
  funkoTypeSchema,
} from '@utils/funkoUtils';
import { entryNameSchema, newEntryCollectionIdsSchema } from '@utils/entryUtils';

// The funko's own fields: what its form sends, and what a patch may change.
export const FunkoFieldsSchema = object({
  name: entryNameSchema,
  number: funkoNumberSchema,
  type: funkoTypeSchema,
  categoryId: funkoCategoryIdSchema,
  seriesId: funkoSeriesIdSchema,
  isChase: funkoIsChaseSchema,
  exclusive: funkoExclusiveSchema,
});

// A new funko also names the collections its first copies go in (at least one), saved with it in one go.
export const CreateFunkoSchema = FunkoFieldsSchema.shape({
  collectionIds: newEntryCollectionIdsSchema,
});

export const UpdateFunkoSchema = FunkoFieldsSchema.partial();

export type FunkoFields = InferType<typeof FunkoFieldsSchema>;
export type CreateFunko = InferType<typeof CreateFunkoSchema>;
export type UpdateFunko = InferType<typeof UpdateFunkoSchema>;

export type DeleteFunkoOptions = {
  // Removes the funko from every collection first; without it a funko in a collection answers 409.
  force?: boolean;
};
