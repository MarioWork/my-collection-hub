import type { LiveSectionUtil } from '@app-types/utility';
import { useMatches } from 'react-router';
import { isSectionRouteHandle } from '@application/routes/sectionMiddleware';

// The section of the page on screen, from its section route's handle. Only pages inside a section call it; anywhere
// else it throws, so a page never quietly means Funko.
export function useSection(): LiveSectionUtil {
  const matches = useMatches();
  const sectionHandle = matches.map((match) => match.handle).find(isSectionRouteHandle);

  if (!sectionHandle) throw new Error('useSection is only for pages inside a section');

  return sectionHandle.section;
}
