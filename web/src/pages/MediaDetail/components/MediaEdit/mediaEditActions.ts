import type { ActionFunctionArgs } from 'react-router';
import type { MediaTitleApiModel } from '@app-types/models';
import type { JSONResponseUtil } from '@app-types/utility';
import mediaService from '@services/mediaService/mediaService';
import { UpdateMediaTitleSchema, type UpdateMediaTitle } from '@services/mediaService/mediaService.type';
import { failWhenInvalid } from '@utils/actionUtils';
import { parseFormData } from '@utils/formDataUtils';

type EditMediaTitleFormData = { title: UpdateMediaTitle };

// PATCH /media/:titleId with the form's fields; null clears an optional one.
export const editMediaTitleAction = async ({
  request,
  params,
}: ActionFunctionArgs): Promise<JSONResponseUtil<MediaTitleApiModel>> => {
  const { title } = parseFormData<EditMediaTitleFormData>(await request.formData());

  return failWhenInvalid(async () => {
    const valid = await UpdateMediaTitleSchema.validate(title);

    return mediaService.updateMediaTitle(Number(params.entryId), valid);
  });
};
