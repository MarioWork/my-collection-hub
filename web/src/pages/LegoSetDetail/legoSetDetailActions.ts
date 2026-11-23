import { redirect, type ActionFunctionArgs } from 'react-router';
import { HttpVerbsUtil, SectionUtil, type JSONResponseUtil } from '@app-types/utility';
import { sectionRoutesPaths } from '@application/routes/routesUtils';
import entryImageService from '@services/entryImageService/entryImageService';
import {
  ReorderImagesSchema,
  RotateImageSchema,
  UploadImagesSchema,
} from '@services/entryImageService/entryImageService.type';
import { failWhenInvalid } from '@utils/actionUtils';
import {
  addEntryToCollection,
  MembershipSchema,
  removeEntryFromCollection,
  type Membership,
} from '@utils/entryMembershipUtils';
import { PHOTO_FIELD } from '@utils/pendingPhotoUtils';
import legoSetService from '@services/legoSetService/legoSetService';
import { parseFormData } from '@utils/formDataUtils';

type DeleteLegoSetFormData = { force?: boolean };

const LEGO_PATHS = sectionRoutesPaths(SectionUtil.LEGO);

// DELETE /lego/:setId, with `force` from the confirm dialog's checkbox. Success leaves the page.
export const deleteLegoSetAction = async ({
  request,
  params,
}: ActionFunctionArgs): Promise<JSONResponseUtil | Response> => {
  const { force } = parseFormData<DeleteLegoSetFormData>(await request.formData());
  const result = await legoSetService.deleteLegoSet(Number(params.entryId), { force: force === true });

  return result.success ? redirect(LEGO_PATHS.catalogue.BASE) : result;
};

type ReorderFormData = { imageIds: number[] };
type RotateFormData = { degrees: number };

// POST adds the set to a collection, DELETE takes it out: the page's Owned / Wishlist toggles and Lists menu.
export const membershipAction = async ({ request, params }: ActionFunctionArgs): Promise<JSONResponseUtil> => {
  const entryId = Number(params.entryId);
  const { collectionId } = parseFormData<Membership>(await request.formData());

  return failWhenInvalid(async () => {
    const valid = await MembershipSchema.validate({ collectionId });
    const isAdd = request.method === HttpVerbsUtil.POST;

    if (isAdd) return addEntryToCollection(entryId, valid.collectionId);

    return removeEntryFromCollection(entryId, valid.collectionId);
  });
};

// POST uploads photos (multipart, field "file"); PATCH reorders them.
export const imagesAction = async ({ request, params }: ActionFunctionArgs): Promise<JSONResponseUtil> => {
  const entryId = Number(params.entryId);
  const formData = await request.formData();

  if (request.method === HttpVerbsUtil.POST) {
    return failWhenInvalid(async () => {
      const { files } = await UploadImagesSchema.validate({ files: formData.getAll(PHOTO_FIELD) });

      return entryImageService.addEntryImages(entryId, files);
    });
  }

  const { imageIds } = parseFormData<ReorderFormData>(formData);

  return failWhenInvalid(async () => {
    const valid = await ReorderImagesSchema.validate({ imageIds });

    return entryImageService.reorderEntryImages(entryId, valid);
  });
};

// POST rotates one photo; DELETE removes it.
export const imageAction = async ({ request, params }: ActionFunctionArgs): Promise<JSONResponseUtil> => {
  const entryId = Number(params.entryId);
  const imageId = Number(params.imageId);

  if (request.method === HttpVerbsUtil.DELETE) return entryImageService.deleteEntryImage(entryId, imageId);

  const { degrees } = parseFormData<RotateFormData>(await request.formData());

  return failWhenInvalid(async () => {
    const valid = await RotateImageSchema.validate({ degrees });

    return entryImageService.rotateEntryImage(entryId, imageId, valid);
  });
};
