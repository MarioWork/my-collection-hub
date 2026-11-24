import type { RouteObject } from 'react-router';
import { SectionUtil, type SectionRouteHandleUtil } from '@app-types/utility';
import { LIVE_SECTIONS } from '@utils/sectionUtils';
import { sectionRoutesPaths } from '../routesUtils';
import { sectionMiddleware } from '../sectionMiddleware';
import { collectionRoutes } from './collectionRoutes';
import { configurationRoutes } from './configurationRoutes';
import { funkoRoutes } from './funkoRoutes';
import { statueRoutes } from './statueRoutes';
import { mediaRoutes } from './mediaRoutes';
import { bookRoutes } from './bookRoutes';
import { legoSetRoutes } from './legoSetRoutes';
import { retiredSectionRoutes } from './redirectRoutes';
import { tagRoutes } from './tagRoutes';

// Each live section's own pages: Add, its list and its entries' pages.
const SECTION_OWN_ROUTES: Record<SectionUtil, RouteObject[]> = {
  [SectionUtil.FUNKO]: funkoRoutes,
  [SectionUtil.STATUES]: statueRoutes,
  [SectionUtil.MEDIA]: mediaRoutes,
  [SectionUtil.BOOKS]: bookRoutes,
  [SectionUtil.LEGO]: legoSetRoutes,
};

// Every section's home: the index route, the same page for each.
const sectionHomeRoute: RouteObject = { index: true, lazy: () => import('@pages/SectionHome/SectionHome.route') };

// One section's route: its own pages plus the ones every section shares (its home, collections, tags, Configurations,
// the retired addresses), all under its segment. The middleware tells every loader and action below that they work on this section, so each
// asks the API for it by name; the handle tells the components (useSection).
export function sectionRoutes(section: SectionUtil): RouteObject {
  const paths = sectionRoutesPaths(section);
  const handle: SectionRouteHandleUtil = { section };

  return {
    path: paths.HOME,
    handle,
    middleware: [sectionMiddleware(section)],
    children: [
      sectionHomeRoute,
      ...SECTION_OWN_ROUTES[section],
      ...collectionRoutes(paths),
      ...tagRoutes(paths),
      ...configurationRoutes(paths),
      ...retiredSectionRoutes(paths),
    ],
  };
}

// Every live section's route, for the app shell.
export const liveSectionRoutes: RouteObject[] = LIVE_SECTIONS.map(sectionRoutes);
