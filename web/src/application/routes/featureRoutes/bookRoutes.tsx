import type { RouteObject } from 'react-router';
import { SectionUtil } from '@app-types/utility';
import { sectionRoutesPaths } from '../routesUtils';
import { listIndexRoute } from './redirectRoutes';

const BOOKS_PATHS = sectionRoutesPaths(SectionUtil.BOOKS);
const { entries } = BOOKS_PATHS;

// The Books section's own pages: Add, its list and each book's page. Its home is the list. The pages
// every section shares (collections, tags, Configurations) come from sectionRoutes.tsx.
export const bookRoutes: RouteObject[] = [
  listIndexRoute,
  { path: BOOKS_PATHS.ADD, lazy: () => import('@pages/BookAdd/BookAdd.route') },
  { path: entries.BASE, lazy: () => import('@pages/BookList/BookList.route') },
  {
    path: entries.detail(),
    lazy: () => import('@pages/BookDetail/BookDetail.route'),
    children: [
      { path: entries.edit(), lazy: () => import('@pages/BookDetail/components/BookEdit/BookEdit.route') },
      { path: entries.editItem(), lazy: () => import('@components/EditItemSheet/EditItemSheet.route') },
    ],
  },
  {
    path: entries.delete(),
    lazy: { action: async () => (await import('@pages/BookDetail/bookDetailActions')).deleteBookAction },
  },
  {
    path: entries.membership(),
    lazy: { action: async () => (await import('@pages/BookDetail/bookDetailActions')).membershipAction },
  },
  {
    path: entries.images(),
    lazy: { action: async () => (await import('@pages/BookDetail/bookDetailActions')).imagesAction },
  },
  {
    path: entries.image(),
    lazy: { action: async () => (await import('@pages/BookDetail/bookDetailActions')).imageAction },
  },
];
