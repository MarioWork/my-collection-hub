import type { RouteObject } from 'react-router';
import { SectionUtil } from '@app-types/utility';
import { sectionRoutesPaths } from '../routesUtils';
import { listIndexRoute } from './redirectRoutes';

const LEGO_PATHS = sectionRoutesPaths(SectionUtil.LEGO);
const { entries } = LEGO_PATHS;

// The Lego section's own pages: Add, its list and each set's page. Its home is the list. The pages
// every section shares (collections, tags, Configurations) come from sectionRoutes.tsx.
export const legoSetRoutes: RouteObject[] = [
  listIndexRoute,
  { path: LEGO_PATHS.ADD, lazy: () => import('@pages/LegoSetAdd/LegoSetAdd.route') },
  { path: entries.BASE, lazy: () => import('@pages/LegoSetList/LegoSetList.route') },
  {
    path: entries.detail(),
    lazy: () => import('@pages/LegoSetDetail/LegoSetDetail.route'),
    children: [
      { path: entries.edit(), lazy: () => import('@pages/LegoSetDetail/components/LegoSetEdit/LegoSetEdit.route') },
      { path: entries.editItem(), lazy: () => import('@components/EditItemSheet/EditItemSheet.route') },
    ],
  },
  {
    path: entries.delete(),
    lazy: { action: async () => (await import('@pages/LegoSetDetail/legoSetDetailActions')).deleteLegoSetAction },
  },
  {
    path: entries.membership(),
    lazy: { action: async () => (await import('@pages/LegoSetDetail/legoSetDetailActions')).membershipAction },
  },
  {
    path: entries.images(),
    lazy: { action: async () => (await import('@pages/LegoSetDetail/legoSetDetailActions')).imagesAction },
  },
  {
    path: entries.image(),
    lazy: { action: async () => (await import('@pages/LegoSetDetail/legoSetDetailActions')).imageAction },
  },
];
