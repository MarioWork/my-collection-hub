import { createContext, type MiddlewareFunction } from 'react-router';
import type { LiveSection } from '@utils/sectionUtils';

// The section whose pages are open, for every loader and action below a section's route:
// `context.get(sectionContext)`. They pass it to the API, which would otherwise answer Funko. No default value:
// reading it outside a section throws instead of quietly meaning Funko.
export const sectionContext = createContext<LiveSection>();

// Put on each section's route (featureRoutes/sectionRoutes.tsx): every page, form and action below it works on
// that section. Components read the same section from the route's handle (useSection).
export function sectionMiddleware(section: LiveSection): MiddlewareFunction {
  return ({ context }) => {
    context.set(sectionContext, section);
  };
}

// The handle on a section's route, so components below it know their section without a request.
export type SectionRouteHandle = { section: LiveSection };

export function isSectionRouteHandle(handle: unknown): handle is SectionRouteHandle {
  return typeof handle === 'object' && handle !== null && 'section' in handle;
}
