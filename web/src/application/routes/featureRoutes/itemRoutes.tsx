import type { RouteObject } from 'react-router';
import type { SectionRoutesPaths } from '../routesUtils';

// Every item across a section's collections. Editing one opens its collection's own sheet; closing goes back here.
export function itemRoutes({ ITEMS }: SectionRoutesPaths): RouteObject[] {
  return [{ path: ITEMS, lazy: () => import('@pages/AllItems/AllItems.route') }];
}
