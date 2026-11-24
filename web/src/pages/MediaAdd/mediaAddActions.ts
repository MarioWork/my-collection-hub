import type { ActionFunctionArgs } from 'react-router';
import { SectionUtil, type JSONResponseUtil } from '@app-types/utility';
import mediaService from '@services/mediaService/mediaService';
import { CreateMediaTitleSchema, type MediaTitleFields } from '@services/mediaService/mediaService.type';
import { failWhenInvalid } from '@utils/actionUtils';
import { openCreatedEntry, type NewEntryFormData } from '@utils/entryRouteActions';
import { parseFormData } from '@utils/formDataUtils';

// Creates the title with its first copy in each ticked collection (one request, all or nothing), then opens its
// page (where images are added).
export const createMediaTitleAction = async ({ request }: ActionFunctionArgs): Promise<JSONResponseUtil | Response> => {
  const { entry, collectionIds } = parseFormData<NewEntryFormData<MediaTitleFields>>(await request.formData());

  return failWhenInvalid(async () => {
    const valid = await CreateMediaTitleSchema.validate({ ...entry, collectionIds });

    return openCreatedEntry(await mediaService.addMediaTitle(valid), SectionUtil.MEDIA);
  });
};
