import type { RouteObject } from 'react-router';
import { SectionUtil } from '@app-types/utility';
import { sectionRoutesPaths } from '../routesUtils';
import { listIndexRoute } from './redirectRoutes';

const MEDIA_PATHS = sectionRoutesPaths(SectionUtil.MEDIA);
const { entries } = MEDIA_PATHS;

// The Media section's own pages: Add, its list and each title's page. Its home is the list. The pages
// every section shares (collections, tags, Configurations) come from sectionRoutes.tsx.
// Naming: the pages are named after the section (Media*), the models and service calls after its entry, the title
// (MediaTitle*): one title is one Media entry.
export const mediaRoutes: RouteObject[] = [
  listIndexRoute,
  { path: MEDIA_PATHS.ADD, lazy: () => import('@pages/MediaAdd/MediaAdd.route') },
  { path: entries.BASE, lazy: () => import('@pages/MediaList/MediaList.route') },
  {
    path: entries.detail(),
    lazy: () => import('@pages/MediaDetail/MediaDetail.route'),
    children: [
      { path: entries.edit(), lazy: () => import('@pages/MediaDetail/components/MediaEdit/MediaEdit.route') },
      { path: entries.editItem(), lazy: () => import('@components/EditItemSheet/EditItemSheet.route') },
    ],
  },
  {
    path: entries.delete(),
    lazy: { action: async () => (await import('@pages/MediaDetail/mediaDetailActions')).deleteMediaTitleAction },
  },
  {
    path: entries.membership(),
    lazy: { action: async () => (await import('@pages/MediaDetail/mediaDetailActions')).membershipAction },
  },
  {
    path: entries.images(),
    lazy: { action: async () => (await import('@pages/MediaDetail/mediaDetailActions')).imagesAction },
  },
  {
    path: entries.image(),
    lazy: { action: async () => (await import('@pages/MediaDetail/mediaDetailActions')).imageAction },
  },
];
