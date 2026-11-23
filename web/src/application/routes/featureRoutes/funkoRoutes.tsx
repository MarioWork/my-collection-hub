import type { RouteObject } from 'react-router';
import { FUNKO_SECTION_PATHS } from '../routesUtils';

const { catalogue } = FUNKO_SECTION_PATHS;

// The Funko section's own pages: its home, Add, the catalogue and each funko's page. The pages every section shares
// (collections, items, tags, Configurations) come from sectionRoutes.tsx.
export const funkoRoutes: RouteObject[] = [
  { index: true, lazy: () => import('@pages/FunkoHome/FunkoHome.route') },
  { path: FUNKO_SECTION_PATHS.ADD, lazy: () => import('@pages/Add/Add.route') },
  {
    path: catalogue.BASE,
    lazy: () => import('@pages/FunkoList/FunkoList.route'),
  },
  {
    path: catalogue.detail(),
    lazy: () => import('@pages/FunkoDetail/FunkoDetail.route'),
    children: [
      {
        path: catalogue.edit(),
        lazy: () => import('@pages/FunkoDetail/components/FunkoEdit/FunkoEdit.route'),
      },
      // The collection page's item sheet, opened over this page instead of sending you to the collection.
      {
        path: catalogue.editItem(),
        lazy: () => import('@components/EditItemSheet/EditItemSheet.route'),
      },
    ],
  },
  {
    path: catalogue.delete(),
    lazy: { action: async () => (await import('@pages/FunkoDetail/funkoDetailActions')).deleteFunkoAction },
  },
  {
    path: catalogue.membership(),
    lazy: { action: async () => (await import('@pages/FunkoDetail/funkoDetailActions')).membershipAction },
  },
  {
    path: catalogue.images(),
    lazy: { action: async () => (await import('@pages/FunkoDetail/funkoDetailActions')).funkoImagesAction },
  },
  {
    path: catalogue.image(),
    lazy: { action: async () => (await import('@pages/FunkoDetail/funkoDetailActions')).funkoImageAction },
  },
];
