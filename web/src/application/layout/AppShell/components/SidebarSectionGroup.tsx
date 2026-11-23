import { useLocation } from 'react-router';
import { isNavigationItemActive, type SectionNavigation } from '@utils/navigationUtils';
import { SidebarGroup, SidebarGroupLabel, SidebarMenu, SidebarSeparator } from '@components/ui/sidebar';
import SidebarNavigationEntry from './SidebarNavigationEntry';

type Props = {
  sectionNavigation: SectionNavigation;
};

// One section in the sidebar: its name, its pages, then the lists it manages. Collapsed to icons, the name hides and
// a line keeps the sections apart.
function SidebarSectionGroup({ sectionNavigation: { label, pages, managePages } }: Props) {
  const { pathname } = useLocation();
  const headingId = `sidebar-section-${label.toLowerCase()}`;

  return (
    <>
      <SidebarSeparator />
      <SidebarGroup aria-labelledby={headingId} role="group" className="p-0">
        <SidebarGroupLabel id={headingId} className="px-4">
          {label}
        </SidebarGroupLabel>
        <SidebarMenu className="gap-2 p-2 group-data-[collapsible=icon]:items-center">
          {[...pages, ...managePages].map((item) => (
            <SidebarNavigationEntry key={item.to} item={item} isActive={isNavigationItemActive(item, pathname)} />
          ))}
        </SidebarMenu>
      </SidebarGroup>
    </>
  );
}

export default SidebarSectionGroup;
