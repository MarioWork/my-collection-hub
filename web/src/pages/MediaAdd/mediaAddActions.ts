import { redirect, type ActionFunctionArgs } from 'react-router';
import { SectionUtil, type JSONResponseUtil } from '@app-types/utility';
import { sectionRoutesPaths } from '@application/routes/routesUtils';
import mediaService from '@services/mediaService/mediaService';
import { CreateMediaTitleSchema, type CreateMediaTitle } from '@services/mediaService/mediaService.type';
import { failWhenInvalid } from '@utils/actionUtils';
import { addNewEntryToCollections, NewEntryCollectionIdsSchema, partlySavedEntry } from '@utils/entryMembershipUtils';
import { parseFormData } from '@utils/formDataUtils';

type AddMediaTitleFormData = { title: CreateMediaTitle; collectionIds: number[] };

const MEDIA_PATHS = sectionRoutesPaths(SectionUtil.MEDIA);

// Creates the title, files it in the ticked collections, then opens its page (where photos are added).
export const createMediaTitleAction = async ({ request }: ActionFunctionArgs): Promise<JSONResponseUtil | Response> => {
  const { title, collectionIds } = parseFormData<AddMediaTitleFormData>(await request.formData());

  return failWhenInvalid(async () => {
    const validTitle = await CreateMediaTitleSchema.validate(title);
    const validCollectionIds = await NewEntryCollectionIdsSchema.validate(collectionIds ?? []);
    const created = await mediaService.addMediaTitle(validTitle);

    if (!created.success || !created.data) return created;

    const failedNames = await addNewEntryToCollections(created.data.id, validCollectionIds, SectionUtil.MEDIA);

    if (failedNames.length > 0) return partlySavedEntry(created.data, failedNames);

    return redirect(MEDIA_PATHS.catalogue.detail(String(created.data.id)));
  });
};
