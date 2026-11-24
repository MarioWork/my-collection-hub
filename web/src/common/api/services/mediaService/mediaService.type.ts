import { object, type InferType } from 'yup';
import { mediaFormatSchema, mediaTypeSchema, mediaYearSchema } from '@utils/mediaUtils';
import { entryNameSchema, newEntryCollectionIdsSchema, optionalIdSchema } from '@utils/entryUtils';

// The title's own fields: what its form sends, and what a patch may change. Only the name is required; the others
// are null when left empty (a patch clears them with null).
export const MediaTitleFieldsSchema = object({
  name: entryNameSchema,
  categoryId: optionalIdSchema,
  type: mediaTypeSchema,
  format: mediaFormatSchema,
  platformId: optionalIdSchema,
  year: mediaYearSchema,
});

// A new title also names the collections its first copies go in (at least one), saved with it in one go.
export const CreateMediaTitleSchema = MediaTitleFieldsSchema.shape({
  collectionIds: newEntryCollectionIdsSchema,
});

export const UpdateMediaTitleSchema = MediaTitleFieldsSchema.partial();

export type MediaTitleFields = InferType<typeof MediaTitleFieldsSchema>;
export type CreateMediaTitle = InferType<typeof CreateMediaTitleSchema>;
export type UpdateMediaTitle = InferType<typeof UpdateMediaTitleSchema>;

export type DeleteMediaTitleOptions = {
  // Removes the title from every collection first; without it a title in a collection answers 409.
  force?: boolean;
};
