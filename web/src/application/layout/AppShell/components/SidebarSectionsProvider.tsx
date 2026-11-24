import { useState } from 'react';
import { useLocation } from 'react-router';
import { SidebarSectionsStartUtil, type SectionUtil } from '@app-types/utility';
import { useSidebarSectionsStart } from '@hooks/useSidebarSectionsStart';
import { sectionOfPathname } from '@utils/navigationUtils';
import { SidebarSectionsContext } from './SidebarSectionsContext';

type Props = {
  children: React.ReactNode;
};

// The groups opened or closed on this visit; the others follow the Settings preference.
type OpenedSections = Partial<Record<SectionUtil, boolean>>;

function openedSectionsFor(currentSection: SectionUtil | undefined): OpenedSections {
  if (currentSection === undefined) return {};

  return { [currentSection]: true };
}

// Keeps each section group open or closed while browsing (in memory: a reload starts again from the preference).
// The group holding the page on screen opens, so the current page's link is always in view.
function SidebarSectionsProvider({ children }: Props) {
  const { pathname } = useLocation();
  const currentSection = sectionOfPathname(pathname);
  const [sectionsStart] = useSidebarSectionsStart();
  const [openedSections, setOpenedSections] = useState<OpenedSections>(() => openedSectionsFor(currentSection));
  const [shownSection, setShownSection] = useState(currentSection);

  // The page moved to another section: open its group (the previous-value pattern, not an effect).
  if (currentSection !== shownSection) {
    setShownSection(currentSection);
    setOpenedSections({ ...openedSections, ...openedSectionsFor(currentSection) });
  }

  const isOpenByDefault = sectionsStart === SidebarSectionsStartUtil.EXPANDED;

  const isSectionOpen = (section: SectionUtil) => openedSections[section] ?? isOpenByDefault;

  const setSectionOpen = (section: SectionUtil, isOpen: boolean) => {
    setOpenedSections((previous) => ({ ...previous, [section]: isOpen }));
  };

  return <SidebarSectionsContext value={{ isSectionOpen, setSectionOpen }}>{children}</SidebarSectionsContext>;
}

export default SidebarSectionsProvider;
