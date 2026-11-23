import { object, type InferType } from 'yup';
import {
  mediaFormatSchema,
  mediaOptionalIdSchema,
  mediaTitleNameSchema,
  mediaTypeSchema,
  mediaYearSchema,
} from '@utils/mediaUtils';

// Only the name is required; the others are null when left empty (a patch clears them with null).
export const CreateMediaTitleSchema = object({
  name: mediaTitleNameSchema,
  categoryId: mediaOptionalIdSchema,
  type: mediaTypeSchema,
  format: mediaFormatSchema,
  platformId: mediaOptionalIdSchema,
  year: mediaYearSchema,
});

export const UpdateMediaTitleSchema = CreateMediaTitleSchema.partial();

export type CreateMediaTitle = InferType<typeof CreateMediaTitleSchema>;
export type UpdateMediaTitle = InferType<typeof UpdateMediaTitleSchema>;

export type DeleteMediaTitleOptions = {
  // Removes the title from every collection first; without it a title in a collection answers 409.
  force?: boolean;
};
