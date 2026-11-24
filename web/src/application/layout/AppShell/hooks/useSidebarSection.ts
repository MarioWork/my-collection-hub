import { use } from 'react';
import type { SectionUtil } from '@app-types/utility';
import { withViewTransition } from '@utils/viewTransitionUtils';
import { SidebarSectionsContext } from '../components/SidebarSectionsContext';

// One section's open state, for its disclosure button. Opening or closing cross-fades as a View Transition
// (reduced motion: instant); openWithoutTransition is for a change that already animates on its own.
export function useSidebarSection(section: SectionUtil) {
  const sidebarSections = use(SidebarSectionsContext);

  if (sidebarSections === null) throw new Error('useSidebarSection needs a SidebarSectionsProvider above it');

  const setIsOpen = (isOpen: boolean) => {
    void withViewTransition(() => sidebarSections.setSectionOpen(section, isOpen));
  };

  const openWithoutTransition = () => {
    sidebarSections.setSectionOpen(section, true);
  };

  return { isOpen: sidebarSections.isSectionOpen(section), setIsOpen, openWithoutTransition };
}
