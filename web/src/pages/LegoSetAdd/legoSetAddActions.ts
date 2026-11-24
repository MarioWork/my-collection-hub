import type { ActionFunctionArgs } from 'react-router';
import { SectionUtil, type JSONResponseUtil } from '@app-types/utility';
import legoSetService from '@services/legoSetService/legoSetService';
import { CreateLegoSetSchema, type LegoSetFields } from '@services/legoSetService/legoSetService.type';
import { failWhenInvalid } from '@utils/actionUtils';
import { openCreatedEntry, type NewEntryFormData } from '@utils/entryRouteActions';
import { parseFormData } from '@utils/formDataUtils';

// Creates the set with its first copy in each ticked collection (one request, all or nothing), then opens its
// page (where images are added). A set number another set has comes back as the API's 409, naming it.
export const createLegoSetAction = async ({ request }: ActionFunctionArgs): Promise<JSONResponseUtil | Response> => {
  const { entry, collectionIds } = parseFormData<NewEntryFormData<LegoSetFields>>(await request.formData());

  return failWhenInvalid(async () => {
    const valid = await CreateLegoSetSchema.validate({ ...entry, collectionIds });

    return openCreatedEntry(await legoSetService.addLegoSet(valid), SectionUtil.LEGO);
  });
};
