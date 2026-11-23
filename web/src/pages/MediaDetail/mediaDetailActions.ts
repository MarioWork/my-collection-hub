import type { ActionFunctionArgs } from 'react-router';
import { SectionUtil } from '@app-types/utility';
import { sectionRoutesPaths } from '@application/routes/routesUtils';
import mediaService from '@services/mediaService/mediaService';
import { deleteEntry, entryImageAction, entryImagesAction, entryMembershipAction } from '@utils/entryRouteActions';

const MEDIA_PATHS = sectionRoutesPaths(SectionUtil.MEDIA);

// DELETE /media/:titleId, with `force` from the confirm dialog's checkbox. Success leaves the page.
export const deleteMediaTitleAction = (args: ActionFunctionArgs) =>
  deleteEntry(args, mediaService.deleteMediaTitle, MEDIA_PATHS.catalogue.BASE);

// The actions every entry page shares: collection membership, adding and reordering images, rotating or removing one.
export const membershipAction = entryMembershipAction;
export const imagesAction = entryImagesAction;
export const imageAction = entryImageAction;
