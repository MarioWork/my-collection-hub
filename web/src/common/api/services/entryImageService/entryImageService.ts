import { axiosActions } from '@api/axiosActions';
import type { EntryId, EntryImageApiModel, EntryImageId } from '@app-types/models';
import { HttpVerbsUtil, type JSONResponseUtil } from '@app-types/utility';
import type { ReorderImages, RotateImage } from './entryImageService.type';

const BASE_ENTRIES_URL = '/entries';
const IMAGES_SEGMENT = 'images';
const ORDER_SEGMENT = 'order';
const ROTATE_SEGMENT = 'rotate';
// The multipart field name the API reads every file from.
export const IMAGE_FILE_FIELD = 'file';
const CONTENT_TYPE_HEADER = 'Content-Type';
export const MULTIPART_CONTENT_TYPE = 'multipart/form-data';

function imagesUrl(entryId: EntryId): string {
  return `${BASE_ENTRIES_URL}/${entryId}/${IMAGES_SEGMENT}`;
}

export default {
  // One multipart request per batch; the server makes every size. Caller passes already-resized files.
  addEntryImages: async (entryId: EntryId, files: File[]): Promise<JSONResponseUtil<EntryImageApiModel[]>> => {
    const body = new FormData();

    for (const file of files) body.append(IMAGE_FILE_FIELD, file, file.name);

    // Told explicitly: with a FormData body axios otherwise labels the request urlencoded under the fetch adapter,
    // and lets the runtime add the multipart boundary when it sees this value.
    return axiosActions<EntryImageApiModel[]>({
      url: imagesUrl(entryId),
      method: HttpVerbsUtil.POST,
      data: body,
      headers: { [CONTENT_TYPE_HEADER]: MULTIPART_CONTENT_TYPE },
    });
  },

  reorderEntryImages: async (
    entryId: EntryId,
    fields: ReorderImages,
  ): Promise<JSONResponseUtil<EntryImageApiModel[]>> =>
    axiosActions<EntryImageApiModel[]>({
      url: `${imagesUrl(entryId)}/${ORDER_SEGMENT}`,
      method: HttpVerbsUtil.PATCH,
      data: fields,
    }),

  rotateEntryImage: async (
    entryId: EntryId,
    imageId: EntryImageId,
    fields: RotateImage,
  ): Promise<JSONResponseUtil<EntryImageApiModel>> =>
    axiosActions<EntryImageApiModel>({
      url: `${imagesUrl(entryId)}/${imageId}/${ROTATE_SEGMENT}`,
      method: HttpVerbsUtil.POST,
      data: fields,
    }),

  deleteEntryImage: async (entryId: EntryId, imageId: EntryImageId): Promise<JSONResponseUtil> =>
    axiosActions({ url: `${imagesUrl(entryId)}/${imageId}`, method: HttpVerbsUtil.DELETE }),
};
