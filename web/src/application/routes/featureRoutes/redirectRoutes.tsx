import type { RouteObject } from 'react-router';
import { LEGACY_ROUTES_PATHS, type SectionRoutesPaths } from '../routesUtils';

const ANY_BELOW = '/*';
// They only redirect; an explicit empty element keeps React Router from warning about a route with nothing to render.
const NOTHING = null;

const redirects = () => import('../redirects');

// The addresses from before sections, each sent to its page in the Funko section. A splat path also matches the
// bare address ("/funkos" as well as "/funkos/12").
export const legacyRoutes: RouteObject[] = [
  {
    path: `${LEGACY_ROUTES_PATHS.FUNKOS}${ANY_BELOW}`,
    lazy: { loader: async () => (await redirects()).funkosRedirectLoader },
    element: NOTHING,
  },
  {
    path: LEGACY_ROUTES_PATHS.ADD,
    lazy: { loader: async () => (await redirects()).addRedirectLoader },
    element: NOTHING,
  },
  {
    path: `${LEGACY_ROUTES_PATHS.COLLECTIONS}${ANY_BELOW}`,
    lazy: { loader: async () => (await redirects()).collectionsRedirectLoader },
    element: NOTHING,
  },
  {
    path: LEGACY_ROUTES_PATHS.ITEMS,
    lazy: { loader: async () => (await redirects()).itemsRedirectLoader },
    element: NOTHING,
  },
  {
    path: `${LEGACY_ROUTES_PATHS.CATEGORIES}${ANY_BELOW}`,
    lazy: { loader: async () => (await redirects()).configurationsRedirectLoader },
    element: NOTHING,
  },
  {
    path: `${LEGACY_ROUTES_PATHS.SERIES}${ANY_BELOW}`,
    lazy: { loader: async () => (await redirects()).configurationsRedirectLoader },
    element: NOTHING,
  },
  {
    path: `${LEGACY_ROUTES_PATHS.TAGS}${ANY_BELOW}`,
    lazy: { loader: async () => (await redirects()).tagsRedirectLoader },
    element: NOTHING,
  },
];

// The index route of a section with no home page of its own (every section but Funko): opens its list.
export const listIndexRoute: RouteObject = {
  index: true,
  lazy: { loader: async () => (await redirects()).listRedirectLoader },
  element: NOTHING,
};

// A section's addresses from before its one list: the catalogue (with whatever followed it) and All items.
export function retiredSectionRoutes({ retired }: SectionRoutesPaths): RouteObject[] {
  return [
    {
      path: `${retired.CATALOGUE}${ANY_BELOW}`,
      lazy: { loader: async () => (await redirects()).retiredCatalogueRedirectLoader },
      element: NOTHING,
    },
    {
      path: retired.ITEMS,
      lazy: { loader: async () => (await redirects()).retiredItemsRedirectLoader },
      element: NOTHING,
    },
  ];
}
