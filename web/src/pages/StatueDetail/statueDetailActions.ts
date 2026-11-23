import type { ActionFunctionArgs } from 'react-router';
import { SectionUtil } from '@app-types/utility';
import { sectionRoutesPaths } from '@application/routes/routesUtils';
import statueService from '@services/statueService/statueService';
import { deleteEntry, entryImageAction, entryImagesAction, entryMembershipAction } from '@utils/entryRouteActions';

const STATUES_PATHS = sectionRoutesPaths(SectionUtil.STATUES);

// DELETE /statues/:statueId, with `force` from the confirm dialog's checkbox. Success leaves the page.
export const deleteStatueAction = (args: ActionFunctionArgs) =>
  deleteEntry(args, statueService.deleteStatue, STATUES_PATHS.catalogue.BASE);

// The actions every entry page shares: collection membership, adding and reordering images, rotating or removing one.
export const membershipAction = entryMembershipAction;
export const imagesAction = entryImagesAction;
export const imageAction = entryImageAction;
