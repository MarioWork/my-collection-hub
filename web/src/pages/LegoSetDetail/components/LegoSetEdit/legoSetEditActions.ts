import type { ActionFunctionArgs } from 'react-router';
import type { LegoSetApiModel } from '@app-types/models';
import type { JSONResponseUtil } from '@app-types/utility';
import legoSetService from '@services/legoSetService/legoSetService';
import { UpdateLegoSetSchema, type UpdateLegoSet } from '@services/legoSetService/legoSetService.type';
import { failWhenInvalid } from '@utils/actionUtils';
import { parseFormData } from '@utils/formDataUtils';

type EditLegoSetFormData = { legoSet: UpdateLegoSet };

// PATCH /lego/:setId with the form's fields; null clears an optional one. Another set's set number answers 409.
export const editLegoSetAction = async ({
  request,
  params,
}: ActionFunctionArgs): Promise<JSONResponseUtil<LegoSetApiModel>> => {
  const { legoSet } = parseFormData<EditLegoSetFormData>(await request.formData());

  return failWhenInvalid(async () => {
    const valid = await UpdateLegoSetSchema.validate(legoSet);

    return legoSetService.updateLegoSet(Number(params.entryId), valid);
  });
};
