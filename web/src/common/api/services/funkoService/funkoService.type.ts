import { object, type InferType } from 'yup';
import {
  funkoCategoryIdSchema,
  funkoSeriesIdSchema,
  funkoExclusiveSchema,
  funkoIsChaseSchema,
  funkoNumberSchema,
  funkoTypeSchema,
} from '@utils/funkoUtils';
import { entryNameSchema } from '@utils/entryUtils';

export const CreateFunkoSchema = object({
  name: entryNameSchema,
  number: funkoNumberSchema,
  type: funkoTypeSchema,
  categoryId: funkoCategoryIdSchema,
  seriesId: funkoSeriesIdSchema,
  isChase: funkoIsChaseSchema,
  exclusive: funkoExclusiveSchema,
});

export const UpdateFunkoSchema = CreateFunkoSchema.partial();

export type CreateFunko = InferType<typeof CreateFunkoSchema>;
export type UpdateFunko = InferType<typeof UpdateFunkoSchema>;

export type DeleteFunkoOptions = {
  // Removes the funko from every collection first; without it a funko in a collection answers 409.
  force?: boolean;
};
