import { redirect, type ActionFunctionArgs } from 'react-router';
import { array, number } from 'yup';
import { SectionUtil, type JSONResponseUtil } from '@app-types/utility';
import { sectionRoutesPaths } from '@application/routes/routesUtils';
import collectionItemService from '@services/collectionItemService/collectionItemService';
import { CreateCollectionItemSchema } from '@services/collectionItemService/collectionItemService.type';
import statueService from '@services/statueService/statueService';
import { CreateStatueSchema, type CreateStatue } from '@services/statueService/statueService.type';
import { failWhenInvalid } from '@utils/actionUtils';
import { parseFormData } from '@utils/formDataUtils';
import { newItemPayload } from '@utils/newItemUtils';

type AddStatueFormData = { statue: CreateStatue; collectionIds: number[] };

const STATUES_PATHS = sectionRoutesPaths(SectionUtil.STATUES);

const collectionIdsSchema = array(number().integer().positive().required()).required();

// One new item per ticked collection. The statue exists already, so a refused item never undoes it: its page shows
// where it really is.
async function fileInCollections(statueId: number, collectionIds: number[]): Promise<void> {
  const item = await CreateCollectionItemSchema.validate(newItemPayload(statueId));

  await Promise.all(collectionIds.map((collectionId) => collectionItemService.addCollectionItem(collectionId, item)));
}

// Creates the statue, files it in the ticked collections, then opens its page (where photos are added).
export const createStatueAction = async ({ request }: ActionFunctionArgs): Promise<JSONResponseUtil | Response> => {
  const { statue, collectionIds } = parseFormData<AddStatueFormData>(await request.formData());

  return failWhenInvalid(async () => {
    const validStatue = await CreateStatueSchema.validate(statue);
    const validCollectionIds = await collectionIdsSchema.validate(collectionIds ?? []);
    const created = await statueService.addStatue(validStatue);

    if (!created.success || !created.data) return created;

    await fileInCollections(created.data.id, validCollectionIds);

    return redirect(STATUES_PATHS.catalogue.detail(String(created.data.id)));
  });
};
