import { redirect, type ActionFunctionArgs } from 'react-router';
import { boolean, object, type InferType } from 'yup';
import type { CollectionId, EntryId } from '@app-types/models';
import { HttpVerbsUtil, type JSONResponseUtil, type SectionUtil } from '@app-types/utility';
import { sectionRoutesPaths } from '@application/routes/routesUtils';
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
import { IMAGE_FIELD } from '@utils/pendingImageUtils';

// The actions every section's entry page shares. Each page's Actions file exports them under its own names, one line
// each, so the routes keep pointing at the page's own file.

// What an entry delete receives: `force` (also takes it out of its collections; every entry is in one, so the
// dialogs always send it) and `isStaying`, sent by the last-copy confirm on a collection's page, which stays where it
// is instead of leaving for the section's list.
export const DeleteEntrySchema = object({
  force: boolean().default(false),
  isStaying: boolean().default(false),
});

type DeleteEntryFormData = InferType<typeof DeleteEntrySchema>;
type DeleteEntryOptions = Pick<DeleteEntryFormData, 'force'>;
type DeleteEntry = (entryId: EntryId, options: DeleteEntryOptions) => Promise<JSONResponseUtil>;

// What every section's Add form sends: the entry's own fields and the collections its first copies go in.
export type NewEntryFormData<Fields> = { entry: Fields; collectionIds: CollectionId[] };

// What a create answers the Add form: the new entry's page on success, otherwise the failure (a duplicate names the
// entry that already exists, and the form links to it).
export function openCreatedEntry(
  created: JSONResponseUtil<{ id: EntryId }>,
  section: SectionUtil,
): JSONResponseUtil | Response {
  if (!created.success || !created.data) return created;

  return redirect(sectionRoutesPaths(section).entries.detail(String(created.data.id)));
}
type ReorderFormData = { imageIds: number[] };
type RotateFormData = { degrees: number };

// DELETE the entry with the section's own service call. Success leaves the page for `leaveTo`, unless asked to stay.
export async function deleteEntry(
  { request, params }: ActionFunctionArgs,
  deleteWith: DeleteEntry,
  leaveTo: string,
): Promise<JSONResponseUtil | Response> {
  const { force, isStaying } = parseFormData<Partial<DeleteEntryFormData>>(await request.formData());

  return failWhenInvalid(async () => {
    const valid = await DeleteEntrySchema.validate({ force, isStaying });
    const result = await deleteWith(Number(params.entryId), { force: valid.force });
    const isLeaving = result.success && !valid.isStaying;

    return isLeaving ? redirect(leaveTo) : result;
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

const INVALID_IMAGES_MESSAGE = 'Only image files can be added, 10 at most at once. Nothing was saved.';
const IMAGES_FAILED_MESSAGE = 'The details are saved, but the new images are not.';
const TRY_AGAIN_MESSAGE = 'Please try again.';

// An Edit panel's Save: the entry's own fields first, then the images picked with them (multipart, field "file").
// In that order a retry is safe: saving the same fields again changes nothing, and no image is ever added twice.
export async function saveWithNewImages<Entry>(
  entryId: EntryId,
  formData: FormData,
  saveFields: () => Promise<JSONResponseUtil<Entry>>,
): Promise<JSONResponseUtil<Entry>> {
  const files = formData.getAll(IMAGE_FIELD);

  if (files.length === 0) return saveFields();

  const isValidUpload = await UploadImagesSchema.isValid({ files });

  if (!isValidUpload) return { success: false, error: { message: INVALID_IMAGES_MESSAGE } };

  const saved = await saveFields();

  if (!saved.success) return saved;

  const uploaded = await entryImageService.addEntryImages(entryId, files as File[]);

  if (uploaded.success) return saved;

  const reason = uploaded.error?.message ?? TRY_AGAIN_MESSAGE;

  return { success: false, error: { message: `${IMAGES_FAILED_MESSAGE} ${reason}` } };
}

// PATCH reorders the images. New ones come with the Edit panel's Save (`saveWithNewImages`).
export async function entryImagesAction({ request, params }: ActionFunctionArgs): Promise<JSONResponseUtil> {
  const entryId = Number(params.entryId);
  const { imageIds } = parseFormData<ReorderFormData>(await request.formData());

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
