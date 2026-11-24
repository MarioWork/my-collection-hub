import type { ActionFunctionArgs } from 'react-router';
import { FUNKO_ROUTES_PATHS } from '@application/routes/routesUtils';
import funkoService from '@services/funkoService/funkoService';
import { deleteEntry, entryImageAction, entryImagesAction, entryMembershipAction } from '@utils/entryRouteActions';

// DELETE /funkos/:funkoId, with `force` (out of its collections too). Success leaves the page, unless asked to stay.
export const deleteFunkoAction = (args: ActionFunctionArgs) =>
  deleteEntry(args, funkoService.deleteFunko, FUNKO_ROUTES_PATHS.BASE);

// The actions every entry page shares: collection membership, adding and reordering images, rotating or removing one.
export const membershipAction = entryMembershipAction;
export const imagesAction = entryImagesAction;
export const imageAction = entryImageAction;
