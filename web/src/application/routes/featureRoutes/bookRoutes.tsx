import type { RouteObject } from 'react-router';
import { SectionUtil } from '@app-types/utility';
import { sectionRoutesPaths } from '../routesUtils';
import { catalogueIndexRoute } from './redirectRoutes';

const BOOKS_PATHS = sectionRoutesPaths(SectionUtil.BOOKS);
const { catalogue } = BOOKS_PATHS;

// The Books section's own pages: Add, the catalogue and each book's page. Its home is the catalogue. The pages
// every section shares (collections, items, tags, Configurations) come from sectionRoutes.tsx.
export const bookRoutes: RouteObject[] = [
  catalogueIndexRoute,
  { path: BOOKS_PATHS.ADD, lazy: () => import('@pages/BookAdd/BookAdd.route') },
  { path: catalogue.BASE, lazy: () => import('@pages/BookList/BookList.route') },
  {
    path: catalogue.detail(),
    lazy: () => import('@pages/BookDetail/BookDetail.route'),
    children: [
      { path: catalogue.edit(), lazy: () => import('@pages/BookDetail/components/BookEdit/BookEdit.route') },
      { path: catalogue.editItem(), lazy: () => import('@components/EditItemSheet/EditItemSheet.route') },
    ],
  },
  {
    path: catalogue.delete(),
    lazy: { action: async () => (await import('@pages/BookDetail/bookDetailActions')).deleteBookAction },
  },
  {
    path: catalogue.membership(),
    lazy: { action: async () => (await import('@pages/BookDetail/bookDetailActions')).membershipAction },
  },
  {
    path: catalogue.images(),
    lazy: { action: async () => (await import('@pages/BookDetail/bookDetailActions')).imagesAction },
  },
  {
    path: catalogue.image(),
    lazy: { action: async () => (await import('@pages/BookDetail/bookDetailActions')).imageAction },
  },
];
