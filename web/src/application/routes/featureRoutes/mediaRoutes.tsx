import { redirect, type RouteObject } from 'react-router';
import { SectionUtil } from '@app-types/utility';
import { sectionRoutesPaths } from '../routesUtils';

const MEDIA_PATHS = sectionRoutesPaths(SectionUtil.MEDIA);
const { catalogue } = MEDIA_PATHS;

// The Media section's own pages: Add, the catalogue and each title's page. Its home is the catalogue. The pages
// every section shares (collections, items, tags, Configurations) come from sectionRoutes.tsx.
export const mediaRoutes: RouteObject[] = [
  { index: true, loader: () => redirect(catalogue.BASE) },
  { path: MEDIA_PATHS.ADD, lazy: () => import('@pages/MediaAdd/MediaAdd.route') },
  { path: catalogue.BASE, lazy: () => import('@pages/MediaList/MediaList.route') },
  {
    path: catalogue.detail(),
    lazy: () => import('@pages/MediaDetail/MediaDetail.route'),
    children: [
      { path: catalogue.edit(), lazy: () => import('@pages/MediaDetail/components/MediaEdit/MediaEdit.route') },
      { path: catalogue.editItem(), lazy: () => import('@components/EditItemSheet/EditItemSheet.route') },
    ],
  },
  {
    path: catalogue.delete(),
    lazy: { action: async () => (await import('@pages/MediaDetail/mediaDetailActions')).deleteMediaTitleAction },
  },
  {
    path: catalogue.membership(),
    lazy: { action: async () => (await import('@pages/MediaDetail/mediaDetailActions')).membershipAction },
  },
  {
    path: catalogue.images(),
    lazy: { action: async () => (await import('@pages/MediaDetail/mediaDetailActions')).imagesAction },
  },
  {
    path: catalogue.image(),
    lazy: { action: async () => (await import('@pages/MediaDetail/mediaDetailActions')).imageAction },
  },
];
