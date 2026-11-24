import type { SectionNavigation } from '@utils/navigationUtils';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@components/ui/collapsible';
import { SidebarGroup, SidebarGroupLabel, useSidebar } from '@components/ui/sidebar';
import { useSidebarSection } from '../hooks/useSidebarSection';
import SectionToggleLabel from './SectionToggleLabel';
import SidebarDivider from './SidebarDivider';
import SidebarSectionMenu from './SidebarSectionMenu';

// shadcn's useSidebar() state while the desktop sidebar shows icons only.
const ICON_ONLY_STATE = 'collapsed';

// The section's name as a disclosure button. Collapsed to icons, the name hides (and leaves the tab order) and the
// group stays open, so every icon is still there.
const TRIGGER_CLASS = 'w-full gap-2 px-4 group-data-[collapsible=icon]:invisible';

type Props = {
  sectionNavigation: SectionNavigation;
};

// One section in the sidebar: its name, which opens and closes the group, then its pages and the lists it manages.
// Collapsed to icons, a line keeps the sections apart.
function SidebarSectionGroup({ sectionNavigation: { section, label, pages, managePages } }: Props) {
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
          <SectionToggleLabel label={label} />
        </SidebarGroupLabel>
        <CollapsibleContent>
          <SidebarSectionMenu items={[...pages, ...managePages]} />
        </CollapsibleContent>
      </Collapsible>
    </>
  );
}

export default SidebarSectionGroup;
