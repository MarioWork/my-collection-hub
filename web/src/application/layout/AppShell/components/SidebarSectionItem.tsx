import type { SectionNavigation } from '@utils/navigationUtils';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@components/ui/collapsible';
import { SidebarMenuButton, SidebarMenuItem, useSidebar } from '@components/ui/sidebar';
import { useIsCurrentSection } from '../hooks/useIsCurrentSection';
import { useSidebarSection } from '../hooks/useSidebarSection';
import { sectionPagesLabel } from '../utils';
import SectionToggleLabel from './SectionToggleLabel';
import SidebarSectionMenu from './SidebarSectionMenu';

// shadcn's useSidebar() state while the desktop sidebar shows icons only.
const ICON_ONLY_STATE = 'collapsed';

type Props = {
  sectionNavigation: SectionNavigation;
};

// One section in the sidebar, shadcn's collapsible menu item: its icon and name open and close its pages, listed
// indented below. It looks active while one of its pages is on screen, open or not. The icon-only sidebar hides the
// pages (so it reports itself closed), and a click on the section's icon (named by its tooltip) expands the sidebar
// with the section open.
function SidebarSectionItem({ sectionNavigation: { section, label, icon, pages, managePages } }: Props) {
  const { state, setOpen: setSidebarOpen } = useSidebar();
  const { isOpen, setIsOpen, openWithoutTransition } = useSidebarSection(section);
  const isIconOnly = state === ICON_ONLY_STATE;
  const isCurrentSection = useIsCurrentSection(section);

  // The sidebar slides open on its own; a View Transition's snapshot would hide that slide, so this one is instant.
  const expandSidebarWithSection = () => {
    setSidebarOpen(true);
    openWithoutTransition();
  };

  const handleOpenChange = (isNextOpen: boolean) => {
    if (isIconOnly) {
      expandSidebarWithSection();

      return;
    }

    setIsOpen(isNextOpen);
  };

  return (
    <Collapsible open={isOpen && !isIconOnly} onOpenChange={handleOpenChange} render={<SidebarMenuItem />}>
      <CollapsibleTrigger
        render={
          <SidebarMenuButton
            isActive={isCurrentSection}
            aria-current={isCurrentSection ? 'true' : undefined}
            tooltip={label}
            className="group-data-[collapsible=icon]:justify-center"
          />
        }
      >
        <SectionToggleLabel icon={icon} label={label} />
      </CollapsibleTrigger>
      <CollapsibleContent>
        <SidebarSectionMenu items={[...pages, ...managePages]} label={sectionPagesLabel(label)} />
      </CollapsibleContent>
    </Collapsible>
  );
}

export default SidebarSectionItem;
