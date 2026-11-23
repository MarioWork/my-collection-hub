import type { RouteObject } from 'react-router';
import { redirectTo } from '../legacyRedirects';
import { FUNKO_SECTION_PATHS, LEGACY_ROUTES_PATHS } from '../routesUtils';

const ANY_BELOW = '/*';
// They only redirect; an explicit empty element keeps React Router from warning about a route with nothing to render.
const NOTHING = null;
const { configurations } = FUNKO_SECTION_PATHS;

// The addresses from before sections, each sent to its page in the Funko section. A splat path also matches the
// bare address ("/funkos" as well as "/funkos/12").
export const legacyRoutes: RouteObject[] = [
  {
    path: `${LEGACY_ROUTES_PATHS.FUNKOS}${ANY_BELOW}`,
    loader: redirectTo(FUNKO_SECTION_PATHS.catalogue.BASE, { isKeepingRest: true }),
    element: NOTHING,
  },
  { path: LEGACY_ROUTES_PATHS.ADD, loader: redirectTo(FUNKO_SECTION_PATHS.ADD), element: NOTHING },
  {
    path: `${LEGACY_ROUTES_PATHS.COLLECTIONS}${ANY_BELOW}`,
    loader: redirectTo(FUNKO_SECTION_PATHS.collections.BASE, { isKeepingRest: true }),
    element: NOTHING,
  },
  { path: LEGACY_ROUTES_PATHS.ITEMS, loader: redirectTo(FUNKO_SECTION_PATHS.ITEMS), element: NOTHING },
  { path: `${LEGACY_ROUTES_PATHS.CATEGORIES}${ANY_BELOW}`, loader: redirectTo(configurations.BASE), element: NOTHING },
  { path: `${LEGACY_ROUTES_PATHS.SERIES}${ANY_BELOW}`, loader: redirectTo(configurations.BASE), element: NOTHING },
  {
    path: `${LEGACY_ROUTES_PATHS.TAGS}${ANY_BELOW}`,
    loader: redirectTo(FUNKO_SECTION_PATHS.tags.BASE, { isKeepingRest: true }),
    element: NOTHING,
  },
];
