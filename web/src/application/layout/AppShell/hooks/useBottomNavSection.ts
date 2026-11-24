import { useState } from 'react';
import { useLocation } from 'react-router';
import type { SectionUtil } from '@app-types/utility';
import { FIRST_SECTION, sectionOfPathname } from '@utils/navigationUtils';

// The section whose list and collections the bottom bar shows: the one on screen; outside every section (Home,
// Search, Images, Settings), the last one visited on this visit, else the first. In memory: a reload starts again.
export function useBottomNavSection(): SectionUtil {
  const { pathname } = useLocation();
  const currentSection = sectionOfPathname(pathname);
  const [lastSection, setLastSection] = useState<SectionUtil>(currentSection ?? FIRST_SECTION);

  // The page moved into another section: remember it (the previous-value pattern, not an effect).
  if (currentSection !== undefined && currentSection !== lastSection) {
    setLastSection(currentSection);
  }

  return currentSection ?? lastSection;
}
