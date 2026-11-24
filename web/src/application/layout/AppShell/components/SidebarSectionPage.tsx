import { NavLink } from 'react-router';
import { cn } from '@utils/classNameUtils';
import type { NavigationItem } from '@utils/navigationUtils';
import { SidebarMenuSubButton, SidebarMenuSubItem } from '@components/ui/sidebar';
import { SIDEBAR_ACTIVE_LINK_CLASS } from '../utils';

type Props = {
  item: NavigationItem;
  isActive: boolean;
};

// shadcn gives a sub-item's icon the accent colour; on the filled page on screen it takes the text's colour.
const SUB_BUTTON_CLASS = cn(SIDEBAR_ACTIVE_LINK_CLASS, 'data-active:[&>svg]:text-sidebar-primary-foreground');

// One of a section's pages, indented under the section's item. An exact page (Overview) is current on its own path
// only, so a screen reader hears one current page.
function SidebarSectionPage({ item: { label, to, icon: Icon, isExact = false }, isActive }: Props) {
  return (
    <SidebarMenuSubItem>
      <SidebarMenuSubButton
        isActive={isActive}
        render={<NavLink viewTransition to={to} end={isExact} />}
        className={SUB_BUTTON_CLASS}
      >
        <Icon aria-hidden="true" />
        <span>{label}</span>
      </SidebarMenuSubButton>
    </SidebarMenuSubItem>
  );
}

export default SidebarSectionPage;
