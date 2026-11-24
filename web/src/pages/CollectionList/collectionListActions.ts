import type { ActionFunctionArgs } from 'react-router';
import type { JSONResponseUtil } from '@app-types/utility';
import collectionService from '@services/collectionService/collectionService';
import {
  DeleteCollectionSchema,
  type DeleteCollectionOptions,
} from '@services/collectionService/collectionService.type';
import { failWhenInvalid } from '@utils/actionUtils';
import { parseFormData } from '@utils/formDataUtils';

// `force` comes from the second confirm, once the API said the collection holds the last copy of some entries.
export const deleteCollectionAction = async ({ request, params }: ActionFunctionArgs): Promise<JSONResponseUtil> => {
  const { force } = parseFormData<Partial<DeleteCollectionOptions>>(await request.formData());

  return failWhenInvalid(async () => {
    const valid = await DeleteCollectionSchema.validate({ force });

    return collectionService.deleteCollection(Number(params.collectionId), valid);
  });
};

export const setDefaultCollectionAction = async ({ params }: ActionFunctionArgs): Promise<JSONResponseUtil> =>
  collectionService.updateCollection(Number(params.collectionId), { isDefault: true });
