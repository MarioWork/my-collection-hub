import type { RouteObject } from 'react-router';
import { FUNKO_SECTION_PATHS } from '../routesUtils';

const { entries } = FUNKO_SECTION_PATHS;

// The Funko section's own pages: its home, Add, its list and each funko's page. The pages every section shares
// (collections, tags, Configurations) come from sectionRoutes.tsx.
export const funkoRoutes: RouteObject[] = [
  { index: true, lazy: () => import('@pages/FunkoHome/FunkoHome.route') },
  { path: FUNKO_SECTION_PATHS.ADD, lazy: () => import('@pages/Add/Add.route') },
  {
    path: entries.BASE,
    lazy: () => import('@pages/FunkoList/FunkoList.route'),
  },
  {
    path: entries.detail(),
    lazy: () => import('@pages/FunkoDetail/FunkoDetail.route'),
    children: [
      {
        path: entries.edit(),
        lazy: () => import('@pages/FunkoDetail/components/FunkoEdit/FunkoEdit.route'),
      },
      // The collection page's item sheet, opened over this page instead of sending you to the collection.
      {
        path: entries.editItem(),
        lazy: () => import('@components/EditItemSheet/EditItemSheet.route'),
      },
    ],
  },
  {
    path: entries.delete(),
    lazy: { action: async () => (await import('@pages/FunkoDetail/funkoDetailActions')).deleteFunkoAction },
  },
  {
    path: entries.membership(),
    lazy: { action: async () => (await import('@pages/FunkoDetail/funkoDetailActions')).membershipAction },
  },
  {
    path: entries.images(),
    lazy: { action: async () => (await import('@pages/FunkoDetail/funkoDetailActions')).imagesAction },
  },
  {
    path: entries.image(),
    lazy: { action: async () => (await import('@pages/FunkoDetail/funkoDetailActions')).imageAction },
  },
];
