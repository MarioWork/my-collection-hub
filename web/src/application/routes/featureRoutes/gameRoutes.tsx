import type { RouteObject } from 'react-router';
import { SectionUtil } from '@app-types/utility';
import { sectionRoutesPaths } from '../routesUtils';

const GAME_PATHS = sectionRoutesPaths(SectionUtil.GAMES);
const { entries } = GAME_PATHS;

// The Games section's own pages: Add, its list and each game's page. The pages every section shares
// (its home, collections, tags, Configurations) come from sectionRoutes.tsx.
// Naming: the pages, models and service calls are all named after the entry, the game (Game*).
export const gameRoutes: RouteObject[] = [
  { path: GAME_PATHS.ADD, lazy: () => import('@pages/GameAdd/GameAdd.route') },
  { path: entries.BASE, lazy: () => import('@pages/GameList/GameList.route') },
  {
    path: entries.detail(),
    lazy: () => import('@pages/GameDetail/GameDetail.route'),
    children: [
      { path: entries.edit(), lazy: () => import('@pages/GameDetail/components/GameEdit/GameEdit.route') },
      { path: entries.editItem(), lazy: () => import('@components/EditItemSheet/EditItemSheet.route') },
    ],
  },
  {
    path: entries.delete(),
    lazy: { action: async () => (await import('@pages/GameDetail/gameDetailActions')).deleteGameAction },
  },
  {
    path: entries.membership(),
    lazy: { action: async () => (await import('@pages/GameDetail/gameDetailActions')).membershipAction },
  },
  {
    path: entries.images(),
    lazy: { action: async () => (await import('@pages/GameDetail/gameDetailActions')).imagesAction },
  },
  {
    path: entries.image(),
    lazy: { action: async () => (await import('@pages/GameDetail/gameDetailActions')).imageAction },
  },
];
