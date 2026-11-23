import { sectionRoutesPaths, type SectionRoutesPaths } from '@application/routes/routesUtils';
import { useSection } from './useSection';

// Every path of the section on screen: the links of a page any section can show.
export function useSectionPaths(): SectionRoutesPaths {
  return sectionRoutesPaths(useSection());
}
