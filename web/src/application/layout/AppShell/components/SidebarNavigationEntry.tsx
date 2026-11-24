import { NavLink } from 'react-router';
import { SidebarMenuButton, SidebarMenuItem } from '@components/ui/sidebar';
import { cn } from '@utils/classNameUtils';
import type { NavigationItem } from '@utils/navigationUtils';
import { SIDEBAR_ACTIVE_LINK_CLASS } from '../utils';

type Props = {
  item: NavigationItem;
  isActive: boolean;
  size?: 'default' | 'lg';
};

// One sidebar link, the page on screen filled.
function SidebarNavigationEntry({ item: { label, to, icon: Icon }, isActive, size = 'default' }: Props) {
  return (
    <SidebarMenuItem>
      <SidebarMenuButton
        isActive={isActive}
        tooltip={label}
        render={<NavLink viewTransition to={to} />}
        size={size}
        className={cn('group-data-[collapsible=icon]:justify-center', SIDEBAR_ACTIVE_LINK_CLASS)}
      >
        <Icon aria-hidden="true" />
        <span className="group-data-[collapsible=icon]:sr-only">{label}</span>
      </SidebarMenuButton>
    </SidebarMenuItem>
  );
}

export default SidebarNavigationEntry;
