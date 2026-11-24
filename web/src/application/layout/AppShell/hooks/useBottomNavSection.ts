import { useState } from 'react';
import { useLocation } from 'react-router';
import type { SectionUtil } from '@app-types/utility';
import { useVisibleSections } from '@hooks/useVisibleSections';
import { sectionOfPathname } from '@utils/navigationUtils';

// The section whose list and collections the bottom bar shows: the one on screen; outside every section (Home,
// Search, Images, Settings), the last one visited on this visit while it is shown, else the first shown one
// (Settings). In memory: a reload starts again.
export function useBottomNavSection(): SectionUtil {
  const { pathname } = useLocation();
  const visibleSections = useVisibleSections();
  const [firstVisibleSection] = visibleSections;
  const currentSection = sectionOfPathname(pathname);
  const [lastSection, setLastSection] = useState<SectionUtil | undefined>(currentSection);

  // The page moved into another section: remember it (the previous-value pattern, not an effect).
  if (currentSection !== undefined && currentSection !== lastSection) {
    setLastSection(currentSection);
  }

  if (currentSection !== undefined) return currentSection;

  const isLastSectionShown = lastSection !== undefined && visibleSections.includes(lastSection);

  if (isLastSectionShown) return lastSection;

  return firstVisibleSection;
}
