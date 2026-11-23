import type { ActionFunctionArgs } from 'react-router';
import type { ManagedValueApiModel } from '@app-types/models';
import { HttpVerbsUtil, type JSONResponseUtil } from '@app-types/utility';
import { MANAGED_LIST_APIS } from '@api/managedLists';
import { sectionContext } from '@application/routes/sectionMiddleware';
import type { ManageEntityFormData } from '@components/ManageForm';
import { actionForVerbs, failWhenInvalid, type VerbActionMap } from '@utils/actionUtils';
import { parseFormData } from '@utils/formDataUtils';
import { managedListOf } from '@utils/sectionUtils';

// The list named in the URL, if the open section has it.
function managedListApiOf({ params, context }: ActionFunctionArgs) {
  const kind = managedListOf(context.get(sectionContext), params.listKind);

  return kind ? MANAGED_LIST_APIS[kind] : undefined;
}

async function nameOf(request: Request): Promise<string> {
  const { entity } = parseFormData<ManageEntityFormData>(await request.formData());

  return entity.name;
}

// The New form and the pickers that create inline post here: the value joins its list in the open section.
export const createManagedValueAction = async (
  args: ActionFunctionArgs,
): Promise<JSONResponseUtil<ManagedValueApiModel>> => {
  const api = managedListApiOf(args);

  if (!api) return { success: false };

  const name = await nameOf(args.request);

  return failWhenInvalid(() => api.add(args.context.get(sectionContext), name));
};

const renameManagedValueAction = async (args: ActionFunctionArgs): Promise<JSONResponseUtil<ManagedValueApiModel>> => {
  const api = managedListApiOf(args);

  if (!api) return { success: false };

  const name = await nameOf(args.request);

  return failWhenInvalid(() => api.rename(Number(args.params.valueId), name));
};

const deleteManagedValueAction = async (args: ActionFunctionArgs): Promise<JSONResponseUtil> => {
  const api = managedListApiOf(args);

  if (!api) return { success: false };

  return api.remove(Number(args.params.valueId));
};

const MANAGED_VALUE_ACTION_MAP: VerbActionMap = {
  [HttpVerbsUtil.PATCH]: renameManagedValueAction,
  [HttpVerbsUtil.DELETE]: deleteManagedValueAction,
};

// One path per value, two verbs: PATCH renames, DELETE removes (refused, in words, while the value is in use).
export const managedValueAction = actionForVerbs(MANAGED_VALUE_ACTION_MAP);
