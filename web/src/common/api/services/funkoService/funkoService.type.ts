import { object, type InferType } from 'yup';
import {
  funkoCategoryIdSchema,
  funkoSeriesIdSchema,
  funkoExclusiveSchema,
  funkoBarcodeSchema,
  funkoIsChaseSchema,
  funkoNumberSchema,
  funkoTypeSchema,
} from '@utils/funkoUtils';
import { entryNameSchema, newEntryCollectionIdsSchema } from '@utils/entryUtils';
import { CreateCollectionItemSchema } from '@services/collectionItemService/collectionItemService.type';

// The funko's own fields: what its form sends, and what a patch may change.
export const FunkoFieldsSchema = object({
  name: entryNameSchema,
  number: funkoNumberSchema,
  type: funkoTypeSchema,
  categoryId: funkoCategoryIdSchema,
  seriesId: funkoSeriesIdSchema,
  isChase: funkoIsChaseSchema,
  exclusive: funkoExclusiveSchema,
  barcode: funkoBarcodeSchema,
});

// What every first copy of a new funko holds (an item's facts, minus its entry); left out, plain copies.
export const NewFunkoCopiesSchema = CreateCollectionItemSchema.omit(['entryId']).default(undefined).optional();

// A new funko also names the collections its first copies go in (at least one), and what those copies hold, saved
// with it in one go.
export const CreateFunkoSchema = FunkoFieldsSchema.shape({
  collectionIds: newEntryCollectionIdsSchema,
  copies: NewFunkoCopiesSchema,
});

export const UpdateFunkoSchema = FunkoFieldsSchema.partial();

export type FunkoFields = InferType<typeof FunkoFieldsSchema>;
export type CreateFunko = InferType<typeof CreateFunkoSchema>;
export type UpdateFunko = InferType<typeof UpdateFunkoSchema>;

export type DeleteFunkoOptions = {
  // Removes the funko from every collection first; without it a funko in a collection answers 409.
  force?: boolean;
};
