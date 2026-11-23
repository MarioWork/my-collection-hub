import { z } from 'zod';
import { IdParamSchema, IdSchema } from '../../../lib/ids.ts';
import { EntryImageResponseSchema } from '../entries.type.ts';

export const ROTATION_DEGREES = [90, 180, 270] as const;

// Mounted under /entries/:entryId/images.
export const EntryImagesParamsSchema = z.object({
  entryId: IdParamSchema,
});

export const EntryImageParamsSchema = EntryImagesParamsSchema.extend({
  imageId: IdParamSchema,
});

export const ImageFromUrlSchema = z.strictObject({
  url: z.url({ protocol: /^https?$/ }),
});

export const ReorderImagesSchema = z.strictObject({
  imageIds: z.array(IdSchema).min(1),
});

export const RotateImageSchema = z.strictObject({
  degrees: z.literal(ROTATION_DEGREES),
});

export const EntryImageListResponseSchema = z.array(EntryImageResponseSchema);

export type ReorderImages = z.infer<typeof ReorderImagesSchema>;
export type RotateImage = z.infer<typeof RotateImageSchema>;
