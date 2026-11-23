import { redirect, type ActionFunctionArgs } from 'react-router';
import { SectionUtil, type JSONResponseUtil } from '@app-types/utility';
import { sectionRoutesPaths } from '@application/routes/routesUtils';
import statueService from '@services/statueService/statueService';
import { CreateStatueSchema, type CreateStatue } from '@services/statueService/statueService.type';
import { failWhenInvalid } from '@utils/actionUtils';
import { addNewEntryToCollections, NewEntryCollectionIdsSchema, partlySavedEntry } from '@utils/entryMembershipUtils';
import { parseFormData } from '@utils/formDataUtils';

type AddStatueFormData = { statue: CreateStatue; collectionIds: number[] };

const STATUES_PATHS = sectionRoutesPaths(SectionUtil.STATUES);

// Creates the statue, files it in the ticked collections, then opens its page (where images are added).
export const createStatueAction = async ({ request }: ActionFunctionArgs): Promise<JSONResponseUtil | Response> => {
  const { statue, collectionIds } = parseFormData<AddStatueFormData>(await request.formData());

  return failWhenInvalid(async () => {
    const validStatue = await CreateStatueSchema.validate(statue);
    const validCollectionIds = await NewEntryCollectionIdsSchema.validate(collectionIds ?? []);
    const created = await statueService.addStatue(validStatue);

    if (!created.success || !created.data) return created;

    const failedNames = await addNewEntryToCollections(created.data.id, validCollectionIds, SectionUtil.STATUES);

    if (failedNames.length > 0) return partlySavedEntry(created.data, failedNames);

    return redirect(STATUES_PATHS.catalogue.detail(String(created.data.id)));
  });
};
