import type { RouteObject } from 'react-router';
import { SectionUtil, type LiveSectionUtil, type SectionRouteHandleUtil } from '@app-types/utility';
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
import { itemRoutes } from './itemRoutes';
import { tagRoutes } from './tagRoutes';

// Each live section's own pages: its home (the index route), Add, its catalogue and its entries' pages.
const SECTION_OWN_ROUTES: Record<LiveSectionUtil, RouteObject[]> = {
  [SectionUtil.FUNKO]: funkoRoutes,
  [SectionUtil.STATUES]: statueRoutes,
  [SectionUtil.MEDIA]: mediaRoutes,
  [SectionUtil.BOOKS]: bookRoutes,
  [SectionUtil.LEGO]: legoSetRoutes,
};

// One section's route: its own pages plus the ones every section shares (collections, items, tags, Configurations),
// all under its segment. The middleware tells every loader and action below that they work on this section, so each
// asks the API for it by name; the handle tells the components (useSection).
export function sectionRoutes(section: LiveSectionUtil): RouteObject {
  const paths = sectionRoutesPaths(section);
  const handle: SectionRouteHandleUtil = { section };

  return {
    path: paths.HOME,
    handle,
    middleware: [sectionMiddleware(section)],
    children: [
      ...SECTION_OWN_ROUTES[section],
      ...collectionRoutes(paths),
      ...itemRoutes(paths),
      ...tagRoutes(paths),
      ...configurationRoutes(paths),
    ],
  };
}

// Every live section's route, for the app shell.
export const liveSectionRoutes: RouteObject[] = LIVE_SECTIONS.map(sectionRoutes);
