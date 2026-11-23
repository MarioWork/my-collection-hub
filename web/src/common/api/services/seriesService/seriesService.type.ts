import { object, type InferType } from 'yup';
import { seriesNameSchema } from '@utils/seriesUtils';
import { sectionSchema } from '@utils/sectionUtils';

export const CreateSeriesSchema = object({
  section: sectionSchema,
  name: seriesNameSchema,
});

// The section is fixed at creation.
export const UpdateSeriesSchema = CreateSeriesSchema.omit(['section']).partial();

export type CreateSeries = InferType<typeof CreateSeriesSchema>;
export type UpdateSeries = InferType<typeof UpdateSeriesSchema>;
