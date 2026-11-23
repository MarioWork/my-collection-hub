import { IMAGE_FILE_FIELD } from '@services/entryImageService/entryImageService';
import { resizeImageFiles } from '@utils/imageResizeUtils';

// image/jpeg first: Safari transcodes HEIC to the first listed type. No `capture` on this input, so iOS offers
// Take Photo / Photo Library; the camera-only input is separate and single-file.
export const LIBRARY_ACCEPT = 'image/jpeg,image/png,image/webp';
// The camera always hands back a JPEG.
export const CAMERA_ACCEPT = 'image/jpeg';
// The multipart field the API reads every image from; one name, owned by the service.
export const IMAGE_FIELD = IMAGE_FILE_FIELD;
export const MAX_IMAGES_PER_BATCH = 10;

export type PendingImage = {
  id: string;
  file: File;
  previewUrl: string;
};

export function toPendingImages(files: File[]): PendingImage[] {
  return files.map((file) => ({ id: crypto.randomUUID(), file, previewUrl: URL.createObjectURL(file) }));
}

export function releasePreviews(images: PendingImage[]): void {
  for (const image of images) URL.revokeObjectURL(image.previewUrl);
}

export async function prepareUpload(images: PendingImage[]): Promise<FormData> {
  const resized = await resizeImageFiles(images.map((image) => image.file));
  const body = new FormData();

  for (const file of resized) body.append(IMAGE_FIELD, file, file.name);

  return body;
}
