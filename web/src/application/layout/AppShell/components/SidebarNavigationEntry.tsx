import { NavLink } from 'react-router';
import { SidebarMenuButton, SidebarMenuItem } from '@components/ui/sidebar';
import type { NavigationItem } from '@utils/navigationUtils';

type Props = {
  item: NavigationItem;
  isActive: boolean;
  size?: 'default' | 'lg';
};

// One sidebar link. The current page is filled with the primary colour; hover on the others stays the quiet grey.
function SidebarNavigationEntry({ item: { label, to, icon: Icon }, isActive, size = 'default' }: Props) {
  return (
    <SidebarMenuItem>
      <SidebarMenuButton
        isActive={isActive}
        tooltip={label}
        render={<NavLink viewTransition to={to} />}
        size={size}
        className="group-data-[collapsible=icon]:justify-center data-active:bg-sidebar-primary data-active:text-sidebar-primary-foreground data-active:hover:bg-primary-hover data-active:hover:text-sidebar-primary-foreground"
      >
        <Icon aria-hidden="true" />
        <span className="group-data-[collapsible=icon]:sr-only">{label}</span>
      </SidebarMenuButton>
    </SidebarMenuItem>
  );
}

export default SidebarNavigationEntry;
