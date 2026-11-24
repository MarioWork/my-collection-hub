import type { ActionFunctionArgs } from 'react-router';
import { SectionUtil } from '@app-types/utility';
import { sectionRoutesPaths } from '@application/routes/routesUtils';
import legoSetService from '@services/legoSetService/legoSetService';
import { deleteEntry, entryImageAction, entryImagesAction, entryMembershipAction } from '@utils/entryRouteActions';

const LEGO_PATHS = sectionRoutesPaths(SectionUtil.LEGO);

// DELETE /lego/:setId, with `force` (out of its collections too). Success leaves the page, unless asked to stay.
export const deleteLegoSetAction = (args: ActionFunctionArgs) =>
  deleteEntry(args, legoSetService.deleteLegoSet, LEGO_PATHS.entries.BASE);

// The actions every entry page shares: collection membership, adding and reordering images, rotating or removing one.
export const membershipAction = entryMembershipAction;
export const imagesAction = entryImagesAction;
export const imageAction = entryImageAction;
