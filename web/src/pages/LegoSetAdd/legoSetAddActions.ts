import { redirect, type ActionFunctionArgs } from 'react-router';
import { SectionUtil, type JSONResponseUtil } from '@app-types/utility';
import { sectionRoutesPaths } from '@application/routes/routesUtils';
import legoSetService from '@services/legoSetService/legoSetService';
import { CreateLegoSetSchema, type CreateLegoSet } from '@services/legoSetService/legoSetService.type';
import { failWhenInvalid } from '@utils/actionUtils';
import { addNewEntryToCollections, NewEntryCollectionIdsSchema, partlySavedEntry } from '@utils/entryMembershipUtils';
import { parseFormData } from '@utils/formDataUtils';

type AddLegoSetFormData = { legoSet: CreateLegoSet; collectionIds: number[] };

const LEGO_PATHS = sectionRoutesPaths(SectionUtil.LEGO);

// Creates the set, files it in the ticked collections, then opens its page (where photos are added). A set number
// another set has comes back as the API's 409, naming it.
export const createLegoSetAction = async ({ request }: ActionFunctionArgs): Promise<JSONResponseUtil | Response> => {
  const { legoSet, collectionIds } = parseFormData<AddLegoSetFormData>(await request.formData());

  return failWhenInvalid(async () => {
    const validLegoSet = await CreateLegoSetSchema.validate(legoSet);
    const validCollectionIds = await NewEntryCollectionIdsSchema.validate(collectionIds ?? []);
    const created = await legoSetService.addLegoSet(validLegoSet);

    if (!created.success || !created.data) return created;

    const failedNames = await addNewEntryToCollections(created.data.id, validCollectionIds, SectionUtil.LEGO);

    if (failedNames.length > 0) return partlySavedEntry(created.data, failedNames);

    return redirect(LEGO_PATHS.catalogue.detail(String(created.data.id)));
  });
};
