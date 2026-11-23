import type { ActionFunctionArgs } from 'react-router';
import type { StatueApiModel } from '@app-types/models';
import type { JSONResponseUtil } from '@app-types/utility';
import statueService from '@services/statueService/statueService';
import { UpdateStatueSchema, type UpdateStatue } from '@services/statueService/statueService.type';
import { failWhenInvalid } from '@utils/actionUtils';
import { parseFormData } from '@utils/formDataUtils';

type EditStatueFormData = { statue: UpdateStatue };

// PATCH /statues/:statueId with the form's fields; null clears an optional one.
export const editStatueAction = async ({
  request,
  params,
}: ActionFunctionArgs): Promise<JSONResponseUtil<StatueApiModel>> => {
  const { statue } = parseFormData<EditStatueFormData>(await request.formData());

  return failWhenInvalid(async () => {
    const valid = await UpdateStatueSchema.validate(statue);

    return statueService.updateStatue(Number(params.entryId), valid);
  });
};
