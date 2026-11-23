import type { RouteObject } from 'react-router';
import { LEGACY_ROUTES_PATHS } from '../routesUtils';

const ANY_BELOW = '/*';
// They only redirect; an explicit empty element keeps React Router from warning about a route with nothing to render.
const NOTHING = null;

const legacyRedirects = () => import('../legacyRedirects');

// The addresses from before sections, each sent to its page in the Funko section. A splat path also matches the
// bare address ("/funkos" as well as "/funkos/12").
export const legacyRoutes: RouteObject[] = [
  {
    path: `${LEGACY_ROUTES_PATHS.FUNKOS}${ANY_BELOW}`,
    lazy: { loader: async () => (await legacyRedirects()).funkosRedirectLoader },
    element: NOTHING,
  },
  {
    path: LEGACY_ROUTES_PATHS.ADD,
    lazy: { loader: async () => (await legacyRedirects()).addRedirectLoader },
    element: NOTHING,
  },
  {
    path: `${LEGACY_ROUTES_PATHS.COLLECTIONS}${ANY_BELOW}`,
    lazy: { loader: async () => (await legacyRedirects()).collectionsRedirectLoader },
    element: NOTHING,
  },
  {
    path: LEGACY_ROUTES_PATHS.ITEMS,
    lazy: { loader: async () => (await legacyRedirects()).itemsRedirectLoader },
    element: NOTHING,
  },
  {
    path: `${LEGACY_ROUTES_PATHS.CATEGORIES}${ANY_BELOW}`,
    lazy: { loader: async () => (await legacyRedirects()).configurationsRedirectLoader },
    element: NOTHING,
  },
  {
    path: `${LEGACY_ROUTES_PATHS.SERIES}${ANY_BELOW}`,
    lazy: { loader: async () => (await legacyRedirects()).configurationsRedirectLoader },
    element: NOTHING,
  },
  {
    path: `${LEGACY_ROUTES_PATHS.TAGS}${ANY_BELOW}`,
    lazy: { loader: async () => (await legacyRedirects()).tagsRedirectLoader },
    element: NOTHING,
  },
];
