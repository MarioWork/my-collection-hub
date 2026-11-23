import type { ActionFunctionArgs } from 'react-router';
import type { FunkoApiModel } from '@app-types/models';
import type { JSONResponseUtil } from '@app-types/utility';
import collectionItemService from '@services/collectionItemService/collectionItemService';
import { CreateCollectionItemSchema } from '@services/collectionItemService/collectionItemService.type';
import entryImageService from '@services/entryImageService/entryImageService';
import funkoService from '@services/funkoService/funkoService';
import { CreateFunkoSchema, type CreateFunko } from '@services/funkoService/funkoService.type';
import { parseFormData } from '@utils/formDataUtils';
import { IMAGE_FIELD } from '@utils/pendingImageUtils';
import { collectionIdSchema, type AddItem, type AddResult } from './addUtils';
import { failWhenInvalid } from '@utils/actionUtils';

type CreateFormData = {
  funko: CreateFunko;
  // One per chosen collection; none means the catalogue only.
  items: AddItem[];
};

export type AddActionData = JSONResponseUtil<AddResult>;

const MIN_IMAGES = 1;
const IMAGES_REQUIRED = 'Add at least one image.';
const NEW_ITEM_DETAILS_SCHEMA = CreateCollectionItemSchema.omit(['entryId']);
const IMAGES_FAILED = 'The images did not upload, so nothing was saved. Please try again.';
const COLLECTION_FAILED = 'It could not be added to one of the lists, so nothing was saved. Please try again.';
// The undo itself failed: the funko is there without everything, and the error links to it (existingId).
const PARTLY_SAVED = 'It was saved, but not completely. Open it to finish.';

type StepResult = { success: true } | { success: false; message: string };

async function uploadImages(funkoId: number, images: File[]): Promise<StepResult> {
  const uploaded = await entryImageService.addEntryImages(funkoId, images);

  if (uploaded.success) return { success: true };

  return { success: false, message: uploaded.error?.message ?? IMAGES_FAILED };
}

// Checked before anything is written: a bad item must stop the save before the funko exists.
async function validateItem({ collectionId, ...details }: AddItem): Promise<AddItem> {
  const validCollectionId = await collectionIdSchema.validate(collectionId);
  const validDetails = await NEW_ITEM_DETAILS_SCHEMA.validate(details);

  return { ...validDetails, collectionId: validCollectionId };
}

async function fileInCollections(funkoId: number, items: AddItem[]): Promise<StepResult> {
  const results = await Promise.all(
    items.map(({ collectionId, ...details }) =>
      collectionItemService.addCollectionItem(collectionId, { ...details, entryId: funkoId }),
    ),
  );
  const hasFailure = results.some((result) => !result.success);

  if (hasFailure) return { success: false, message: COLLECTION_FAILED };

  return { success: true };
}

// All or nothing: a later step failed, so the new funko goes again (force: out of any list it already reached,
// its images with it) and the form shows why. If even that fails, the error links to the half-saved funko.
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

// Needs at least one image. Creates the funko first (the images and items need its id), then uploads the images and
// files it in every chosen collection, each with its own details. All or nothing: if a later step fails, the funko is deleted again.
async function createAndFile({ funko, items }: CreateFormData, images: File[]): Promise<AddActionData> {
  const validFunko = await CreateFunkoSchema.validate(funko);
  const validItems = await Promise.all(items.map(validateItem));

  if (images.length < MIN_IMAGES) return { success: false, error: { message: IMAGES_REQUIRED } };

  const created = await funkoService.addFunko(validFunko);

  if (!created.success || !created.data) return { success: false, error: created.error };

  const funkoId = created.data.id;
  const imagesResult = await uploadImages(funkoId, images);

  if (!imagesResult.success) return undoCreate(funkoId, imagesResult.message);

  const collectionsResult = await fileInCollections(funkoId, validItems);

  if (!collectionsResult.success) return undoCreate(funkoId, collectionsResult.message);

  return { success: true, data: { funko: await latestFunko(created.data) } };
}

export const addFunkoAction = async ({ request }: ActionFunctionArgs): Promise<AddActionData> => {
  const formData = await request.formData();
  const images = formData.getAll(IMAGE_FIELD).filter((value): value is File => value instanceof File);
  const data = parseFormData<CreateFormData>(formData);

  return failWhenInvalid(() => createAndFile(data, images));
};
