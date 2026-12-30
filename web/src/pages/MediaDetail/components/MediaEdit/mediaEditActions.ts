import type { ActionFunctionArgs } from 'react-router';
import type { MediaTitleApiModel } from '@app-types/models';
import type { JSONResponseUtil } from '@app-types/utility';
import mediaService from '@services/mediaService/mediaService';
import { UpdateMediaTitleSchema, type UpdateMediaTitle } from '@services/mediaService/mediaService.type';
import { failWhenInvalid } from '@utils/actionUtils';
import { saveWithNewImages } from '@utils/entryRouteActions';
import { parseFormData } from '@utils/formDataUtils';

type EditMediaTitleFormData = { title: UpdateMediaTitle };

// PATCH /media/:titleId with the form's fields; null clears an optional one. Then its new images.
export const editMediaTitleAction = async ({
  request,
  params,
}: ActionFunctionArgs): Promise<JSONResponseUtil<MediaTitleApiModel>> => {
  const entryId = Number(params.entryId);
  const formData = await request.formData();
  const { title } = parseFormData<EditMediaTitleFormData>(formData);

  return failWhenInvalid(async () => {
    const valid = await UpdateMediaTitleSchema.validate(title);

    return saveWithNewImages(entryId, formData, () => mediaService.updateMediaTitle(entryId, valid));
  });
};
