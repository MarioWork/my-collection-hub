import type { ActionFunctionArgs } from 'react-router';
import { SectionUtil } from '@app-types/utility';
import { sectionRoutesPaths } from '@application/routes/routesUtils';
import gameService from '@services/gameService/gameService';
import { deleteEntry, entryImageAction, entryImagesAction, entryMembershipAction } from '@utils/entryRouteActions';

const GAME_PATHS = sectionRoutesPaths(SectionUtil.GAMES);

// DELETE /games/:gameId, with `force` (out of its collections too). Success leaves the page, unless asked to stay.
export const deleteGameAction = (args: ActionFunctionArgs) =>
  deleteEntry(args, gameService.deleteGame, GAME_PATHS.entries.BASE);

// The actions every entry page shares: collection membership, adding and reordering images, rotating or removing one.
export const membershipAction = entryMembershipAction;
export const imagesAction = entryImagesAction;
export const imageAction = entryImageAction;
