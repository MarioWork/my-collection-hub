import { useLocation } from 'react-router';
import type { SectionUtil } from '@app-types/utility';
import { sectionOfPathname } from '@utils/navigationUtils';

// Whether the page on screen belongs to this section, so its item in the navigation looks active.
export function useIsCurrentSection(section: SectionUtil): boolean {
  const { pathname } = useLocation();

  return sectionOfPathname(pathname) === section;
}
