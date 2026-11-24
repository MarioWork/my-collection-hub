import type { RouteObject } from 'react-router';
import { SectionUtil } from '@app-types/utility';
import { sectionRoutesPaths } from '../routesUtils';
import { listIndexRoute } from './redirectRoutes';

const STATUES_PATHS = sectionRoutesPaths(SectionUtil.STATUES);
const { entries } = STATUES_PATHS;

// The Statues section's own pages: Add, its list and each statue's page. Its home is the list. The pages
// every section shares (collections, tags, Configurations) come from sectionRoutes.tsx.
export const statueRoutes: RouteObject[] = [
  listIndexRoute,
  { path: STATUES_PATHS.ADD, lazy: () => import('@pages/StatueAdd/StatueAdd.route') },
  { path: entries.BASE, lazy: () => import('@pages/StatueList/StatueList.route') },
  {
    path: entries.detail(),
    lazy: () => import('@pages/StatueDetail/StatueDetail.route'),
    children: [
      { path: entries.edit(), lazy: () => import('@pages/StatueDetail/components/StatueEdit/StatueEdit.route') },
      { path: entries.editItem(), lazy: () => import('@components/EditItemSheet/EditItemSheet.route') },
    ],
  },
  {
    path: entries.delete(),
    lazy: { action: async () => (await import('@pages/StatueDetail/statueDetailActions')).deleteStatueAction },
  },
  {
    path: entries.membership(),
    lazy: { action: async () => (await import('@pages/StatueDetail/statueDetailActions')).membershipAction },
  },
  {
    path: entries.images(),
    lazy: { action: async () => (await import('@pages/StatueDetail/statueDetailActions')).imagesAction },
  },
  {
    path: entries.image(),
    lazy: { action: async () => (await import('@pages/StatueDetail/statueDetailActions')).imageAction },
  },
];
