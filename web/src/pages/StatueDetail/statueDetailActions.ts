import type { ActionFunctionArgs } from 'react-router';
import { SectionUtil } from '@app-types/utility';
import { sectionRoutesPaths } from '@application/routes/routesUtils';
import statueService from '@services/statueService/statueService';
import { deleteEntry, entryImageAction, entryImagesAction, entryMembershipAction } from '@utils/entryRouteActions';

const STATUES_PATHS = sectionRoutesPaths(SectionUtil.STATUES);

// DELETE /statues/:statueId, with `force` (out of its collections too). Success leaves the page, unless asked to stay.
export const deleteStatueAction = (args: ActionFunctionArgs) =>
  deleteEntry(args, statueService.deleteStatue, STATUES_PATHS.entries.BASE);

// The actions every entry page shares: collection membership, adding and reordering images, rotating or removing one.
export const membershipAction = entryMembershipAction;
export const imagesAction = entryImagesAction;
export const imageAction = entryImageAction;
