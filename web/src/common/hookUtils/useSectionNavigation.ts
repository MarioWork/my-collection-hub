import { useVisibleSections } from '@hooks/useVisibleSections';
import { sectionNavigationOf, type SectionNavigation } from '@utils/navigationUtils';

// Each shown section and its pages, in the chosen order: in the sidebar on desktop, in the menu on phones.
export function useSectionNavigation(): SectionNavigation[] {
  const visibleSections = useVisibleSections();

  return visibleSections.map(sectionNavigationOf);
}
