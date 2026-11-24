import type { ActionFunctionArgs } from 'react-router';
import { SectionUtil, type JSONResponseUtil } from '@app-types/utility';
import statueService from '@services/statueService/statueService';
import { CreateStatueSchema, type StatueFields } from '@services/statueService/statueService.type';
import { failWhenInvalid } from '@utils/actionUtils';
import { openCreatedEntry, type NewEntryFormData } from '@utils/entryRouteActions';
import { parseFormData } from '@utils/formDataUtils';

// Creates the statue with its first copy in each ticked collection (one request, all or nothing), then opens its
// page (where images are added).
export const createStatueAction = async ({ request }: ActionFunctionArgs): Promise<JSONResponseUtil | Response> => {
  const { entry, collectionIds } = parseFormData<NewEntryFormData<StatueFields>>(await request.formData());

  return failWhenInvalid(async () => {
    const valid = await CreateStatueSchema.validate({ ...entry, collectionIds });

    return openCreatedEntry(await statueService.addStatue(valid), SectionUtil.STATUES);
  });
};
