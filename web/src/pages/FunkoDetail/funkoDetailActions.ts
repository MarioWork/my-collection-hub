import { redirect, type ActionFunctionArgs } from 'react-router';
import type { JSONResponseUtil } from '@app-types/utility';
import { FUNKO_ROUTES_PATHS } from '@application/routes/routesUtils';
import funkoService from '@services/funkoService/funkoService';
import { parseFormData } from '@utils/formDataUtils';

type DeleteFunkoFormData = { force?: boolean };

// DELETE /funkos/:funkoId, with `force` from the confirm dialog's checkbox. Success leaves the page. Membership and
// photo writes are every entry's (`@api/entryActions`).
export const deleteFunkoAction = async ({
  request,
  params,
}: ActionFunctionArgs): Promise<JSONResponseUtil | Response> => {
  const { force } = parseFormData<DeleteFunkoFormData>(await request.formData());
  const result = await funkoService.deleteFunko(Number(params.entryId), { force: force === true });

  return result.success ? redirect(FUNKO_ROUTES_PATHS.BASE) : result;
};
