import type { ActionFunctionArgs } from 'react-router';
import type { CollectionId, FunkoApiModel } from '@app-types/models';
import type { JSONResponseUtil } from '@app-types/utility';
import entryImageService from '@services/entryImageService/entryImageService';
import funkoService from '@services/funkoService/funkoService';
import { CreateFunkoSchema, type FunkoFields } from '@services/funkoService/funkoService.type';
import { failWhenInvalid } from '@utils/actionUtils';
import { parseFormData } from '@utils/formDataUtils';
import { IMAGE_FIELD } from '@utils/pendingImageUtils';
import type { AddCopy, AddResult } from './addUtils';

type CreateFormData = {
  funko: FunkoFields;
  // The collections it goes in (at least one): each gets a copy holding `copy`.
  collectionIds: CollectionId[];
  copy: AddCopy;
};

export type AddActionData = JSONResponseUtil<AddResult>;

const MIN_IMAGES = 1;
const IMAGES_REQUIRED = 'Add at least one image.';
const IMAGES_FAILED = 'The images did not upload, so nothing was saved. Please try again.';
// The undo itself failed: the funko is there without its images, and the error links to it (existingId).
const PARTLY_SAVED = 'It was saved, but not completely. Open it to finish.';

type StepResult = { success: true } | { success: false; message: string };

async function uploadImages(funkoId: number, images: File[]): Promise<StepResult> {
  const uploaded = await entryImageService.addEntryImages(funkoId, images);

  if (uploaded.success) return { success: true };

  return { success: false, message: uploaded.error?.message ?? IMAGES_FAILED };
}

// All or nothing: the image upload failed, so the new funko goes again (force: its copies with it) and the form
// shows why. If even that fails, the error links to the half-saved funko.
async function undoCreate(funkoId: number, message: string): Promise<AddActionData> {
  const removed = await funkoService.deleteFunko(funkoId, { force: true });

  if (!removed.success) return { success: false, error: { message: PARTLY_SAVED, existingId: funkoId } };

  return { success: false, error: { message } };
}

// Read back after the writes so the saved card shows the image and the lists it is now in. The funko exists by
// now, so a failed read falls back to what the create returned rather than losing the success. A deliberate
// exception to "do not try/catch a read" (ts-api-services §7.3): throwing here would show the error page for a
// funko that was saved.
async function latestFunko(fallback: FunkoApiModel): Promise<FunkoApiModel> {
  try {
    return await funkoService.getFunko(fallback.id);
  } catch {
    return fallback;
  }
}

// Needs at least one image and one collection. One create makes the funko and a copy in every chosen collection,
// each holding the form's copy details; then the images upload (their own endpoint). If that fails, the funko is
// deleted again.
async function createAndFile({ funko, collectionIds, copy }: CreateFormData, images: File[]): Promise<AddActionData> {
  const validFunko = await CreateFunkoSchema.validate({ ...funko, collectionIds, copies: copy });

  if (images.length < MIN_IMAGES) return { success: false, error: { message: IMAGES_REQUIRED } };

  const created = await funkoService.addFunko(validFunko);

  if (!created.success || !created.data) return { success: false, error: created.error };

  const funkoId = created.data.id;
  const imagesResult = await uploadImages(funkoId, images);

  if (!imagesResult.success) return undoCreate(funkoId, imagesResult.message);

  return { success: true, data: { funko: await latestFunko(created.data) } };
}

export const addFunkoAction = async ({ request }: ActionFunctionArgs): Promise<AddActionData> => {
  const formData = await request.formData();
  const images = formData.getAll(IMAGE_FIELD).filter((value): value is File => value instanceof File);
  const data = parseFormData<CreateFormData>(formData);

  return failWhenInvalid(() => createAndFile({ ...data, collectionIds: data.collectionIds ?? [] }, images));
};
