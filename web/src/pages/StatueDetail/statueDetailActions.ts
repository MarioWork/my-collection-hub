import { redirect, type ActionFunctionArgs } from 'react-router';
import { SectionUtil, type JSONResponseUtil } from '@app-types/utility';
import { sectionRoutesPaths } from '@application/routes/routesUtils';
import statueService from '@services/statueService/statueService';
import { parseFormData } from '@utils/formDataUtils';

type DeleteStatueFormData = { force?: boolean };

const STATUES_PATHS = sectionRoutesPaths(SectionUtil.STATUES);

// DELETE /statues/:statueId, with `force` from the confirm dialog's checkbox. Success leaves the page. Membership and
// photo writes are every entry's (`@api/entryActions`).
export const deleteStatueAction = async ({
  request,
  params,
}: ActionFunctionArgs): Promise<JSONResponseUtil | Response> => {
  const { force } = parseFormData<DeleteStatueFormData>(await request.formData());
  const result = await statueService.deleteStatue(Number(params.entryId), { force: force === true });

  return result.success ? redirect(STATUES_PATHS.catalogue.BASE) : result;
};
