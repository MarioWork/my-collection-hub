import type { RouteObject } from 'react-router';
import { SectionUtil } from '@app-types/utility';
import { sectionRoutesPaths } from '../routesUtils';
import { catalogueIndexRoute } from './redirectRoutes';

const LEGO_PATHS = sectionRoutesPaths(SectionUtil.LEGO);
const { catalogue } = LEGO_PATHS;

// The Lego section's own pages: Add, the catalogue and each set's page. Its home is the catalogue. The pages
// every section shares (collections, items, tags, Configurations) come from sectionRoutes.tsx.
export const legoSetRoutes: RouteObject[] = [
  catalogueIndexRoute,
  { path: LEGO_PATHS.ADD, lazy: () => import('@pages/LegoSetAdd/LegoSetAdd.route') },
  { path: catalogue.BASE, lazy: () => import('@pages/LegoSetList/LegoSetList.route') },
  {
    path: catalogue.detail(),
    lazy: () => import('@pages/LegoSetDetail/LegoSetDetail.route'),
    children: [
      { path: catalogue.edit(), lazy: () => import('@pages/LegoSetDetail/components/LegoSetEdit/LegoSetEdit.route') },
      { path: catalogue.editItem(), lazy: () => import('@components/EditItemSheet/EditItemSheet.route') },
    ],
  },
  {
    path: catalogue.delete(),
    lazy: { action: async () => (await import('@pages/LegoSetDetail/legoSetDetailActions')).deleteLegoSetAction },
  },
  {
    path: catalogue.membership(),
    lazy: { action: async () => (await import('@pages/LegoSetDetail/legoSetDetailActions')).membershipAction },
  },
  {
    path: catalogue.images(),
    lazy: { action: async () => (await import('@pages/LegoSetDetail/legoSetDetailActions')).imagesAction },
  },
  {
    path: catalogue.image(),
    lazy: { action: async () => (await import('@pages/LegoSetDetail/legoSetDetailActions')).imageAction },
  },
];
