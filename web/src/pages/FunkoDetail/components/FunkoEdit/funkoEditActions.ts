import type { ActionFunctionArgs } from 'react-router';
import type { FunkoApiModel, FunkoId } from '@app-types/models';
import type { JSONResponseUtil } from '@app-types/utility';
import collectionItemService from '@services/collectionItemService/collectionItemService';
import funkoService from '@services/funkoService/funkoService';
import { UpdateFunkoSchema, type UpdateFunko } from '@services/funkoService/funkoService.type';
import { failWhenInvalid } from '@utils/actionUtils';
import { getEntryItems } from '@utils/entryMembershipUtils';
import { isLastCopyFailure } from '@utils/lastCopyUtils';
import { saveWithNewImages } from '@utils/entryRouteActions';
import { newEntryCollectionIdsSchema } from '@utils/entryUtils';
import { parseFormData } from '@utils/formDataUtils';
import { newItemPayload } from '@utils/newItemUtils';

type EditFunkoFormData = { funko: UpdateFunko; collectionIds: number[] };

const COLLECTIONS_FAILED_MESSAGE = 'The details are saved, but a collection could not be changed. Please try again.';

// Adds the funko to the newly picked collections, then removes its items from the ones taken away: added first, so
// it never drops to no copy on the way. Answers the first refusal (a stale page's LAST_COPY included), or undefined
// when every change went through.
async function syncCollections(funko: FunkoApiModel, collectionIds: number[]): Promise<JSONResponseUtil | undefined> {
  const current = await getEntryItems(funko);
  const currentIds = current.map((item) => item.collection.id);
  const toAdd = collectionIds.filter((collectionId) => !currentIds.includes(collectionId));
  const toRemove = current.filter((item) => !collectionIds.includes(item.collection.id));

  const added = await Promise.all(
    toAdd.map((collectionId) => collectionItemService.addCollectionItem(collectionId, newItemPayload(funko.id))),
  );

  const failedAdd = added.find((result) => !result.success);

  if (failedAdd) return failedAdd;

  const removed = await Promise.all(
    toRemove.map((item) => collectionItemService.deleteCollectionItem(item.collection.id, item.id)),
  );

  return removed.find((result) => !result.success);
}

// The funko's details, then its collections.
async function saveFunko(
  funkoId: FunkoId,
  funko: UpdateFunko,
  collectionIds: number[],
): Promise<JSONResponseUtil<FunkoApiModel>> {
  const updated = await funkoService.updateFunko(funkoId, funko);

  if (!updated.success || !updated.data) return updated;

  const syncFailure = await syncCollections(updated.data, collectionIds);

  // The API still refused the funko's last copy (a stale page): the form asks to delete the funko instead.
  if (isLastCopyFailure(syncFailure)) return { success: false, error: syncFailure?.error };

  if (syncFailure) return { success: false, error: { message: COLLECTIONS_FAILED_MESSAGE } };

  return updated;
}

// PATCH /funkos/:funkoId, then the collection changes (at least one stays), then its new images.
export const editFunkoAction = async ({
  request,
  params,
}: ActionFunctionArgs): Promise<JSONResponseUtil<FunkoApiModel>> => {
  const funkoId = Number(params.entryId);
  const formData = await request.formData();
  const { funko, collectionIds } = parseFormData<EditFunkoFormData>(formData);

  return failWhenInvalid(async () => {
    const validFunko = await UpdateFunkoSchema.validate(funko);
    const validCollectionIds = await newEntryCollectionIdsSchema.validate(collectionIds);

    return saveWithNewImages(funkoId, formData, () => saveFunko(funkoId, validFunko, validCollectionIds));
  });
};
