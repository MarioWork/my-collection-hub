import { redirect, type ActionFunctionArgs } from 'react-router';
import { array, number } from 'yup';
import type { CollectionApiModel, StatueApiModel } from '@app-types/models';
import { SectionUtil, type JSONResponseUtil } from '@app-types/utility';
import { sectionRoutesPaths } from '@application/routes/routesUtils';
import { getAllCollections } from '@api/optionLists';
import statueService from '@services/statueService/statueService';
import { CreateStatueSchema, type CreateStatue } from '@services/statueService/statueService.type';
import { failWhenInvalid } from '@utils/actionUtils';
import { addEntryToCollection } from '@utils/entryMembershipUtils';
import { parseFormData } from '@utils/formDataUtils';

type AddStatueFormData = { statue: CreateStatue; collectionIds: number[] };

const STATUES_PATHS = sectionRoutesPaths(SectionUtil.STATUES);

const collectionIdsSchema = array(number().integer().positive().required()).required();

// The ticked collections the new statue could not go in, by name.
async function failedCollectionNames(statueId: number, collectionIds: number[]): Promise<string[]> {
  const results = await Promise.all(
    collectionIds.map(async (collectionId) => ({
      collectionId,
      result: await addEntryToCollection(statueId, collectionId),
    })),
  );
  const failedIds = results.filter(({ result }) => !result.success).map(({ collectionId }) => collectionId);

  if (failedIds.length === 0) return [];

  const collections: CollectionApiModel[] = await getAllCollections(SectionUtil.STATUES);

  return failedIds.map((id) => collections.find((collection) => collection.id === id)?.name ?? `#${id}`);
}

// The statue is saved but missing from some collections: say which, and point at its page (`existingId`) rather than
// leaving the form to save it twice.
function partlySaved(statue: StatueApiModel, collectionNames: string[]): JSONResponseUtil {
  return {
    success: false,
    error: {
      message: `${statue.name} is saved, but could not go in ${collectionNames.join(', ')}. Add it there from its page.`,
      existingId: statue.id,
    },
  };
}

// Creates the statue, files it in the ticked collections, then opens its page (where photos are added).
export const createStatueAction = async ({ request }: ActionFunctionArgs): Promise<JSONResponseUtil | Response> => {
  const { statue, collectionIds } = parseFormData<AddStatueFormData>(await request.formData());

  return failWhenInvalid(async () => {
    const validStatue = await CreateStatueSchema.validate(statue);
    const validCollectionIds = await collectionIdsSchema.validate(collectionIds ?? []);
    const created = await statueService.addStatue(validStatue);

    if (!created.success || !created.data) return created;

    const failedNames = await failedCollectionNames(created.data.id, validCollectionIds);

    if (failedNames.length > 0) return partlySaved(created.data, failedNames);

    return redirect(STATUES_PATHS.catalogue.detail(String(created.data.id)));
  });
};
