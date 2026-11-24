import { ChevronRight } from 'lucide-react';
import { useLocation } from 'react-router';
import { isNavigationItemActive, type SectionNavigation } from '@utils/navigationUtils';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@components/ui/collapsible';
import { SidebarGroup, SidebarGroupLabel, SidebarMenu, useSidebar } from '@components/ui/sidebar';
import { useSidebarSection } from '../hooks/useSidebarSection';
import SidebarDivider from './SidebarDivider';
import SidebarNavigationEntry from './SidebarNavigationEntry';

// shadcn's useSidebar() state while the desktop sidebar shows icons only.
const ICON_ONLY_STATE = 'collapsed';

type Props = {
  sectionNavigation: SectionNavigation;
};

// The section's name as a disclosure button: the chevron turns when the group is open. Collapsed to icons, the name
// hides (and leaves the tab order) and the group stays open, so every icon is still there.
const TRIGGER_CLASS =
  'w-full gap-2 px-4 group-data-[collapsible=icon]:invisible data-panel-open:[&>svg]:rotate-90 [&>svg]:motion-safe:transition-transform';

// One section in the sidebar: its name, which opens and closes the group, then its pages and the lists it manages.
// Collapsed to icons, a line keeps the sections apart.
function SidebarSectionGroup({ sectionNavigation: { section, label, pages, managePages } }: Props) {
  const { pathname } = useLocation();
  const { state } = useSidebar();
  const { isOpen, setIsOpen } = useSidebarSection(section);
  const isIconOnly = state === ICON_ONLY_STATE;
  const triggerId = `sidebar-section-${section}`;

  return (
    <>
      <SidebarDivider />
      <Collapsible
        open={isOpen || isIconOnly}
        onOpenChange={setIsOpen}
        render={<SidebarGroup aria-labelledby={triggerId} role="group" className="p-0" />}
      >
        <SidebarGroupLabel id={triggerId} render={<CollapsibleTrigger />} className={TRIGGER_CLASS}>
          <span className="truncate">{label}</span>
          <ChevronRight aria-hidden="true" className="ml-auto" />
        </SidebarGroupLabel>
        <CollapsibleContent>
          <SidebarMenu className="gap-2 p-2 group-data-[collapsible=icon]:items-center">
            {[...pages, ...managePages].map((item) => (
              <SidebarNavigationEntry key={item.to} item={item} isActive={isNavigationItemActive(item, pathname)} />
            ))}
          </SidebarMenu>
        </CollapsibleContent>
      </Collapsible>
    </>
  );
}

export default SidebarSectionGroup;
