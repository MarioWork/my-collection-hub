import type { RouteObject } from 'react-router';
import { SectionUtil } from '@app-types/utility';
import { redirectTo } from '../legacyRedirects';
import {
  ADD_ROUTES_PATHS,
  COLLECTION_ROUTES_PATHS,
  FUNKO_ROUTES_PATHS,
  ITEM_ROUTES_PATHS,
  LEGACY_ROUTES_PATHS,
  SECTION_ROUTES_PATHS,
  TAG_ROUTES_PATHS,
} from '../routesUtils';

const ANY_BELOW = '/*';
// They only redirect; an explicit empty element keeps React Router from warning about a route with nothing to render.
const NOTHING = null;
const FUNKO_CONFIGURATIONS = SECTION_ROUTES_PATHS.configurations(SectionUtil.FUNKO);

// The addresses from before sections, each sent to its page in the Funko section. A splat path also matches the
// bare address ("/funkos" as well as "/funkos/12").
export const legacyRoutes: RouteObject[] = [
  {
    path: `${LEGACY_ROUTES_PATHS.FUNKOS}${ANY_BELOW}`,
    loader: redirectTo(FUNKO_ROUTES_PATHS.BASE, { isKeepingRest: true }),
    element: NOTHING,
  },
  { path: LEGACY_ROUTES_PATHS.ADD, loader: redirectTo(ADD_ROUTES_PATHS.BASE), element: NOTHING },
  {
    path: `${LEGACY_ROUTES_PATHS.COLLECTIONS}${ANY_BELOW}`,
    loader: redirectTo(COLLECTION_ROUTES_PATHS.BASE, { isKeepingRest: true }),
    element: NOTHING,
  },
  { path: LEGACY_ROUTES_PATHS.ITEMS, loader: redirectTo(ITEM_ROUTES_PATHS.BASE), element: NOTHING },
  { path: `${LEGACY_ROUTES_PATHS.CATEGORIES}${ANY_BELOW}`, loader: redirectTo(FUNKO_CONFIGURATIONS), element: NOTHING },
  { path: `${LEGACY_ROUTES_PATHS.SERIES}${ANY_BELOW}`, loader: redirectTo(FUNKO_CONFIGURATIONS), element: NOTHING },
  {
    path: `${LEGACY_ROUTES_PATHS.TAGS}${ANY_BELOW}`,
    loader: redirectTo(TAG_ROUTES_PATHS.BASE, { isKeepingRest: true }),
    element: NOTHING,
  },
];
