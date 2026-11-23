import type { ActionFunctionArgs } from 'react-router';
import type { TagApiModel } from '@app-types/models';
import type { JSONResponseUtil } from '@app-types/utility';
import { sectionContext } from '@application/routes/sectionMiddleware';
import type { ManageEntityFormData } from '@components/ManageForm';
import tagService from '@services/tagService/tagService';
import { CreateTagSchema } from '@services/tagService/tagService.type';
import { parseFormData } from '@utils/formDataUtils';
import { toTagPayload } from '../../tagListUtils';
import { failWhenInvalid } from '@utils/actionUtils';

// The New tag form and the tag pickers that create inline post here: the tag joins the open section.
export const createTagAction = async ({
  request,
  context,
}: ActionFunctionArgs): Promise<JSONResponseUtil<TagApiModel>> => {
  const formData = parseFormData<ManageEntityFormData>(await request.formData());

  return failWhenInvalid(async () => {
    const valid = await CreateTagSchema.validate({ ...toTagPayload(formData), section: context.get(sectionContext) });

    return tagService.addTag(valid);
  });
};
