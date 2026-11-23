import { array, mixed, number, object, type InferType } from 'yup';

const ROTATION_DEGREES = [90, 180, 270] as const;
// The most images one upload carries, as the API's multipart limit allows.
const MAX_FILES_PER_UPLOAD = 10;
const IMAGE_TYPE_PREFIX = 'image/';

function isImageFile(value: unknown): value is File {
  return value instanceof File && value.type.startsWith(IMAGE_TYPE_PREFIX);
}

// One or more image files, the images of one upload.
export const UploadImagesSchema = object({
  files: array()
    .of(mixed<File>().test('is-image', 'Only image files can be uploaded', isImageFile).required())
    .min(1)
    .max(MAX_FILES_PER_UPLOAD)
    .required(),
});

export const ReorderImagesSchema = object({
  imageIds: array().of(number().integer().positive().required()).min(1).required(),
});

export const RotateImageSchema = object({
  degrees: number()
    .oneOf([...ROTATION_DEGREES])
    .required(),
});

export type UploadImages = InferType<typeof UploadImagesSchema>;
export type ReorderImages = InferType<typeof ReorderImagesSchema>;
export type RotateImage = InferType<typeof RotateImageSchema>;
