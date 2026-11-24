import type { ActionFunctionArgs } from 'react-router';
import type { FunkoApiModel } from '@app-types/models';
import type { JSONResponseUtil } from '@app-types/utility';
import collectionItemService from '@services/collectionItemService/collectionItemService';
import { CreateCollectionItemSchema } from '@services/collectionItemService/collectionItemService.type';
import entryImageService from '@services/entryImageService/entryImageService';
import funkoService from '@services/funkoService/funkoService';
import { CreateFunkoSchema, type FunkoFields } from '@services/funkoService/funkoService.type';
import { failWhenInvalid } from '@utils/actionUtils';
import { findEntryItem } from '@utils/entryMembershipUtils';
import { parseFormData } from '@utils/formDataUtils';
import { IMAGE_FIELD } from '@utils/pendingImageUtils';
import { collectionIdSchema, type AddItem, type AddResult } from './addUtils';

type CreateFormData = {
  funko: FunkoFields;
  // One per chosen collection (at least one): which collection, and what is known about that copy.
  items: AddItem[];
};

export type AddActionData = JSONResponseUtil<AddResult>;

const MIN_IMAGES = 1;
const NEW_ITEM_QUANTITY = 1;
const NEW_ITEM_DETAILS_SCHEMA = CreateCollectionItemSchema.omit(['entryId']);
const IMAGES_REQUIRED = 'Add at least one image.';
const IMAGES_FAILED = 'The images did not upload, so nothing was saved. Please try again.';
const COPY_DETAILS_FAILED = 'The details of a copy could not be saved, so nothing was saved. Please try again.';
// The undo itself failed: the funko is there without everything, and the error links to it (existingId).
const PARTLY_SAVED = 'It was saved, but not completely. Open it to finish.';

type StepResult = { success: true } | { success: false; message: string };

async function uploadImages(funkoId: number, images: File[]): Promise<StepResult> {
  const uploaded = await entryImageService.addEntryImages(funkoId, images);

  if (uploaded.success) return { success: true };

  return { success: false, message: uploaded.error?.message ?? IMAGES_FAILED };
}

// Checked before anything is written: a bad copy must stop the save before the funko exists.
async function validateItem({ collectionId, ...details }: AddItem): Promise<AddItem> {
  const validCollectionId = await collectionIdSchema.validate(collectionId);
  const validDetails = await NEW_ITEM_DETAILS_SCHEMA.validate(details);

  return { ...validDetails, collectionId: validCollectionId };
}

// Whether the card says more about its copy than the create already saved (one copy, nothing else known).
function hasCopyDetails({ quantity, condition, purchasePriceCents, purchasedAt, notes, tagIds }: AddItem): boolean {
  const isMoreThanOne = quantity !== NEW_ITEM_QUANTITY;
  const hasPurchase = purchasePriceCents !== null || purchasedAt !== null;
  const hasNotes = notes !== null && notes !== '';
  const hasCondition = condition !== null;
  const hasTags = (tagIds ?? []).length > 0;

  return isMoreThanOne || hasCondition || hasPurchase || hasNotes || hasTags;
}

// The create made one plain copy per collection; each card with more to say patches its copy.
async function saveCopyDetails(funkoId: number, items: AddItem[]): Promise<StepResult> {
  const results = await Promise.all(
    items.filter(hasCopyDetails).map(async ({ collectionId, ...details }) => {
      const item = await findEntryItem(funkoId, collectionId);

      if (!item) return false;

      const updated = await collectionItemService.updateCollectionItem(collectionId, item.id, details);

      return updated.success;
    }),
  );
  const isEverySaved = results.every((isSaved) => isSaved);

  if (!isEverySaved) return { success: false, message: COPY_DETAILS_FAILED };

  return { success: true };
}

// All or nothing: a later step failed, so the new funko goes again (force: its copies and images with it) and the
// form shows why. If even that fails, the error links to the half-saved funko.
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

// Needs at least one image and one collection. Creates the funko with a copy in every chosen collection (one
// request), then uploads the images and saves what each card says about its copy. All or nothing: if a later step
// fails, the funko is deleted again.
async function createAndFile({ funko, items }: CreateFormData, images: File[]): Promise<AddActionData> {
  const validItems = await Promise.all(items.map(validateItem));
  const validFunko = await CreateFunkoSchema.validate({
    ...funko,
    collectionIds: validItems.map((item) => item.collectionId),
  });

  if (images.length < MIN_IMAGES) return { success: false, error: { message: IMAGES_REQUIRED } };

  const created = await funkoService.addFunko(validFunko);

  if (!created.success || !created.data) return { success: false, error: created.error };

  const funkoId = created.data.id;
  const imagesResult = await uploadImages(funkoId, images);

  if (!imagesResult.success) return undoCreate(funkoId, imagesResult.message);

  const detailsResult = await saveCopyDetails(funkoId, validItems);

  if (!detailsResult.success) return undoCreate(funkoId, detailsResult.message);

  return { success: true, data: { funko: await latestFunko(created.data) } };
}

export const addFunkoAction = async ({ request }: ActionFunctionArgs): Promise<AddActionData> => {
  const formData = await request.formData();
  const images = formData.getAll(IMAGE_FIELD).filter((value): value is File => value instanceof File);
  const data = parseFormData<CreateFormData>(formData);

  return failWhenInvalid(() => createAndFile({ funko: data.funko, items: data.items ?? [] }, images));
};
