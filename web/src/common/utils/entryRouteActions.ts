import { redirect, type ActionFunctionArgs } from 'react-router';
import { boolean, object, type InferType } from 'yup';
import type { EntryId } from '@app-types/models';
import { HttpVerbsUtil, type JSONResponseUtil } from '@app-types/utility';
import entryImageService from '@services/entryImageService/entryImageService';
import {
  ReorderImagesSchema,
  RotateImageSchema,
  UploadImagesSchema,
} from '@services/entryImageService/entryImageService.type';
import { failWhenInvalid } from '@utils/actionUtils';
import {
  addEntryToCollection,
  MembershipSchema,
  removeEntryFromCollection,
  type Membership,
} from '@utils/entryMembershipUtils';
import { parseFormData } from '@utils/formDataUtils';
import { PHOTO_FIELD } from '@utils/pendingPhotoUtils';

// The actions every section's entry page shares. Each page's Actions file exports them under its own names, one line
// each, so the routes keep pointing at the page's own file.

// What an entry page's delete action receives: `force` from the confirm dialog's checkbox (also takes it out of its
// collections).
export const DeleteEntrySchema = object({
  force: boolean().default(false),
});

type DeleteEntryOptions = InferType<typeof DeleteEntrySchema>;
type DeleteEntry = (entryId: EntryId, options: DeleteEntryOptions) => Promise<JSONResponseUtil>;
type ReorderFormData = { imageIds: number[] };
type RotateFormData = { degrees: number };

// DELETE the entry with the section's own service call. Success leaves the page for `leaveTo`.
export async function deleteEntry(
  { request, params }: ActionFunctionArgs,
  deleteWith: DeleteEntry,
  leaveTo: string,
): Promise<JSONResponseUtil | Response> {
  const { force } = parseFormData<Partial<DeleteEntryOptions>>(await request.formData());

  return failWhenInvalid(async () => {
    const valid = await DeleteEntrySchema.validate({ force });
    const result = await deleteWith(Number(params.entryId), valid);

    return result.success ? redirect(leaveTo) : result;
  });
}

// POST adds the entry to a collection, DELETE takes it out: the page's Owned / Wishlist toggles and Lists menu.
export async function entryMembershipAction({ request, params }: ActionFunctionArgs): Promise<JSONResponseUtil> {
  const entryId = Number(params.entryId);
  const { collectionId } = parseFormData<Membership>(await request.formData());

  return failWhenInvalid(async () => {
    const valid = await MembershipSchema.validate({ collectionId });
    const isAdd = request.method === HttpVerbsUtil.POST;

    if (isAdd) return addEntryToCollection(entryId, valid.collectionId);

    return removeEntryFromCollection(entryId, valid.collectionId);
  });
}

// POST uploads images (multipart, field "file"); PATCH reorders them.
export async function entryImagesAction({ request, params }: ActionFunctionArgs): Promise<JSONResponseUtil> {
  const entryId = Number(params.entryId);
  const formData = await request.formData();

  if (request.method === HttpVerbsUtil.POST) {
    return failWhenInvalid(async () => {
      const { files } = await UploadImagesSchema.validate({ files: formData.getAll(PHOTO_FIELD) });

      return entryImageService.addEntryImages(entryId, files);
    });
  }

  const { imageIds } = parseFormData<ReorderFormData>(formData);

  return failWhenInvalid(async () => {
    const valid = await ReorderImagesSchema.validate({ imageIds });

    return entryImageService.reorderEntryImages(entryId, valid);
  });
}

// POST rotates one image; DELETE removes it.
export async function entryImageAction({ request, params }: ActionFunctionArgs): Promise<JSONResponseUtil> {
  const entryId = Number(params.entryId);
  const imageId = Number(params.imageId);

  if (request.method === HttpVerbsUtil.DELETE) return entryImageService.deleteEntryImage(entryId, imageId);

  const { degrees } = parseFormData<RotateFormData>(await request.formData());

  return failWhenInvalid(async () => {
    const valid = await RotateImageSchema.validate({ degrees });

    return entryImageService.rotateEntryImage(entryId, imageId, valid);
  });
}
