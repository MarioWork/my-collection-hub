import type { ActionFunctionArgs } from 'react-router';
import type { CollectionApiModel } from '@app-types/models';
import type { JSONResponseUtil } from '@app-types/utility';
import { sectionContext } from '@application/routes/sectionMiddleware';
import collectionService from '@services/collectionService/collectionService';
import { CreateCollectionSchema, UpdateCollectionSchema } from '@services/collectionService/collectionService.type';
import { parseFormData } from '@utils/formDataUtils';
import { failWhenInvalid } from '@utils/actionUtils';
import type { CollectionPayload } from './collectionFormUtils';

// The form never names a section: a new collection joins the section whose page it was made on.
type CollectionFormData = { collection: CollectionPayload };

// One action for both routes: an id in the URL means update, none means create.
export const saveCollectionAction = async ({
  request,
  params,
  context,
}: ActionFunctionArgs): Promise<JSONResponseUtil<CollectionApiModel>> => {
  const { collection } = parseFormData<CollectionFormData>(await request.formData());

  return failWhenInvalid(async () => {
    if (params.collectionId) {
      const valid = await UpdateCollectionSchema.validate(collection);

      return collectionService.updateCollection(Number(params.collectionId), valid);
    }

    const valid = await CreateCollectionSchema.validate({ ...collection, section: context.get(sectionContext) });

    return collectionService.addCollection(valid);
  });
};
