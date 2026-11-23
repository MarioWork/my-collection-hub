import type { RouteObject } from 'react-router';
import { SectionUtil } from '@app-types/utility';
import { sectionRoutesPaths } from '../routesUtils';
import { catalogueIndexRoute } from './redirectRoutes';

const STATUES_PATHS = sectionRoutesPaths(SectionUtil.STATUES);
const { catalogue } = STATUES_PATHS;

// The Statues section's own pages: Add, the catalogue and each statue's page. Its home is the catalogue. The pages
// every section shares (collections, items, tags, Configurations) come from sectionRoutes.tsx.
export const statueRoutes: RouteObject[] = [
  catalogueIndexRoute,
  { path: STATUES_PATHS.ADD, lazy: () => import('@pages/StatueAdd/StatueAdd.route') },
  { path: catalogue.BASE, lazy: () => import('@pages/StatueList/StatueList.route') },
  {
    path: catalogue.detail(),
    lazy: () => import('@pages/StatueDetail/StatueDetail.route'),
    children: [
      { path: catalogue.edit(), lazy: () => import('@pages/StatueDetail/components/StatueEdit/StatueEdit.route') },
      { path: catalogue.editItem(), lazy: () => import('@components/EditItemSheet/EditItemSheet.route') },
    ],
  },
  {
    path: catalogue.delete(),
    lazy: { action: async () => (await import('@pages/StatueDetail/statueDetailActions')).deleteStatueAction },
  },
  {
    path: catalogue.membership(),
    lazy: { action: async () => (await import('@pages/StatueDetail/statueDetailActions')).membershipAction },
  },
  {
    path: catalogue.images(),
    lazy: { action: async () => (await import('@pages/StatueDetail/statueDetailActions')).imagesAction },
  },
  {
    path: catalogue.image(),
    lazy: { action: async () => (await import('@pages/StatueDetail/statueDetailActions')).imageAction },
  },
];
