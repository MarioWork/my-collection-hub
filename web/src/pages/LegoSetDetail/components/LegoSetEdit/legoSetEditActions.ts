import type { ActionFunctionArgs } from 'react-router';
import type { LegoSetApiModel } from '@app-types/models';
import type { JSONResponseUtil } from '@app-types/utility';
import legoSetService from '@services/legoSetService/legoSetService';
import { UpdateLegoSetSchema, type UpdateLegoSet } from '@services/legoSetService/legoSetService.type';
import { failWhenInvalid } from '@utils/actionUtils';
import { saveWithNewImages } from '@utils/entryRouteActions';
import { parseFormData } from '@utils/formDataUtils';

type EditLegoSetFormData = { legoSet: UpdateLegoSet };

// PATCH /lego/:setId with the form's fields; null clears an optional one. Then its new images. Another set's set number answers 409.
export const editLegoSetAction = async ({
  request,
  params,
}: ActionFunctionArgs): Promise<JSONResponseUtil<LegoSetApiModel>> => {
  const entryId = Number(params.entryId);
  const formData = await request.formData();
  const { legoSet } = parseFormData<EditLegoSetFormData>(formData);

  return failWhenInvalid(async () => {
    const valid = await UpdateLegoSetSchema.validate(legoSet);

    return saveWithNewImages(entryId, formData, () => legoSetService.updateLegoSet(entryId, valid));
  });
};
