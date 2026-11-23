import type { RouteObject } from 'react-router';
import { SectionUtil } from '@app-types/utility';
import { SECTION_ROUTES_PATHS } from '../routesUtils';
import { sectionMiddleware } from '../sectionMiddleware';
import { addRoutes } from './addRoutes';
import { collectionRoutes } from './collectionRoutes';
import { configurationRoutes } from './configurationRoutes';
import { funkoRoutes } from './funkoRoutes';
import { itemRoutes } from './itemRoutes';
import { tagRoutes } from './tagRoutes';

// The Funko section: its home, catalogue, Add, items, collections, tags and Configurations. The middleware tells
// every loader and action below that they work on Funko, so each asks the API for it by name.
export const funkoSectionRoutes: RouteObject[] = [
  {
    path: SECTION_ROUTES_PATHS.home(SectionUtil.FUNKO),
    middleware: [sectionMiddleware(SectionUtil.FUNKO)],
    children: [
      { index: true, lazy: () => import('@pages/FunkoHome/FunkoHome.route') },
      ...funkoRoutes,
      ...addRoutes,
      ...collectionRoutes,
      ...itemRoutes,
      ...tagRoutes,
      ...configurationRoutes,
    ],
  },
];
