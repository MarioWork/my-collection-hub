import type { LiveSectionUtil, SectionRouteHandleUtil } from '@app-types/utility';
import { createContext, type MiddlewareFunction } from 'react-router';

// The section whose pages are open, for every loader and action below a section's route:
// `context.get(sectionContext)`. They pass it to the API, which would otherwise answer Funko. No default value:
// reading it outside a section throws instead of quietly meaning Funko.
export const sectionContext = createContext<LiveSectionUtil>();

// Put on each section's route (featureRoutes/sectionRoutes.tsx): every page, form and action below it works on
// that section. Components read the same section from the route's handle (useSection).
export function sectionMiddleware(section: LiveSectionUtil): MiddlewareFunction {
  return ({ context }) => {
    context.set(sectionContext, section);
  };
}

// Whether a route's handle is a section route's.
export function isSectionRouteHandle(handle: unknown): handle is SectionRouteHandleUtil {
  return typeof handle === 'object' && handle !== null && 'section' in handle;
}
