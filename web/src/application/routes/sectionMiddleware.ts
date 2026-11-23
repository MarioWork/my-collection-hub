import { createContext, type MiddlewareFunction } from 'react-router';
import type { SectionUtil } from '@app-types/utility';

// The section whose pages are open, for every loader and action below a section's route:
// `context.get(sectionContext)`. They pass it to the API, which would otherwise answer Funko. No default value:
// reading it outside a section throws instead of quietly meaning Funko.
export const sectionContext = createContext<SectionUtil>();

// Put on each section's route (featureRoutes/funkoSectionRoutes.tsx): every page, form and action below it works on
// that section.
export function sectionMiddleware(section: SectionUtil): MiddlewareFunction {
  return ({ context }) => {
    context.set(sectionContext, section);
  };
}
