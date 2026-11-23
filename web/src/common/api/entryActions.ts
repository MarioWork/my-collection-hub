// The route actions every section's entry page shares, under its catalogue paths (`:entryId`): adding it to a
// collection or taking it out, and its photos. A new section's routes point at these instead of writing their own.
import type { ActionFunctionArgs } from 'react-router';
import { number } from 'yup';
import { DEFAULT_FIRST_PAGE, HttpVerbsUtil, type JSONResponseUtil } from '@app-types/utility';
import collectionItemService, { ItemApiSearchFields } from '@services/collectionItemService/collectionItemService';
import { CreateCollectionItemSchema } from '@services/collectionItemService/collectionItemService.type';
import entryImageService from '@services/entryImageService/entryImageService';
import { ReorderImagesSchema, RotateImageSchema } from '@services/entryImageService/entryImageService.type';
import { failWhenInvalid } from '@utils/actionUtils';
import { parseFormData } from '@utils/formDataUtils';
import { newItemPayload } from '@utils/newItemUtils';
import { PHOTO_FIELD } from '@utils/pendingPhotoUtils';

type MembershipFormData = { collectionId: number };
type ReorderFormData = { imageIds: number[] };
type RotateFormData = { degrees: number };

// The entry's item, if any, is the one match: an entry sits in a collection at most once.
const SINGLE_ITEM_PAGE_SIZE = '1';

const collectionIdSchema = number().integer().positive().required();

// The entry's one item in that collection, removed. Nothing to remove is a failure.
async function removeFromCollection(entryId: number, collectionId: number): Promise<JSONResponseUtil> {
  const fields = {
    pagination: { page: DEFAULT_FIRST_PAGE, size: SINGLE_ITEM_PAGE_SIZE },
    [ItemApiSearchFields.ENTRY_ID]: String(entryId),
  };
  const items = await collectionItemService.getCollectionItems(collectionId, fields);
  const item = items.data[0];

  if (!item) return { success: false };

  return collectionItemService.deleteCollectionItem(collectionId, item.id);
}

// POST adds the entry to a collection, DELETE removes it: the detail page's Owned toggle and Lists menu.
export const entryMembershipAction = async ({ request, params }: ActionFunctionArgs): Promise<JSONResponseUtil> => {
  const entryId = Number(params.entryId);
  const { collectionId } = parseFormData<MembershipFormData>(await request.formData());

  return failWhenInvalid(async () => {
    const validCollectionId = await collectionIdSchema.validate(collectionId);

    if (request.method === HttpVerbsUtil.POST) {
      const validItem = await CreateCollectionItemSchema.validate(newItemPayload(entryId));

      return collectionItemService.addCollectionItem(validCollectionId, validItem);
    }

    return removeFromCollection(entryId, validCollectionId);
  });
};

// POST uploads photos (multipart, field "file"); PATCH reorders them.
export const entryImagesAction = async ({ request, params }: ActionFunctionArgs): Promise<JSONResponseUtil> => {
  const entryId = Number(params.entryId);
  const formData = await request.formData();

  if (request.method === HttpVerbsUtil.POST) {
    const files = formData.getAll(PHOTO_FIELD).filter((value): value is File => value instanceof File);

    return entryImageService.addEntryImages(entryId, files);
  }

  const { imageIds } = parseFormData<ReorderFormData>(formData);

  return failWhenInvalid(async () => {
    const valid = await ReorderImagesSchema.validate({ imageIds });

    return entryImageService.reorderEntryImages(entryId, valid);
  });
};

// POST rotates one image; DELETE removes it.
export const entryImageAction = async ({ request, params }: ActionFunctionArgs): Promise<JSONResponseUtil> => {
  const entryId = Number(params.entryId);
  const imageId = Number(params.imageId);

  if (request.method === HttpVerbsUtil.DELETE) return entryImageService.deleteEntryImage(entryId, imageId);

  const { degrees } = parseFormData<RotateFormData>(await request.formData());

  return failWhenInvalid(async () => {
    const valid = await RotateImageSchema.validate({ degrees });

    return entryImageService.rotateEntryImage(entryId, imageId, valid);
  });
};
