import { createContext } from 'react';
import type { SectionUtil } from '@app-types/utility';

// Which section groups are open in the navigation. Shared by the desktop sidebar and the phone menu, and kept above
// both, so a group stays as it was left while browsing, even after the phone menu closes.
export type SidebarSectionsContextValue = {
  isSectionOpen: (section: SectionUtil) => boolean;
  setSectionOpen: (section: SectionUtil, isOpen: boolean) => void;
};

export const SidebarSectionsContext = createContext<SidebarSectionsContextValue | null>(null);
