import { NavLink, useLocation } from 'react-router';
import { cn } from '@utils/classNameUtils';
import { isNavigationItemActive, type NavigationItem } from '@utils/navigationUtils';
import { SidebarMenuSub, SidebarMenuSubButton, SidebarMenuSubItem } from '@components/ui/sidebar';
import { SIDEBAR_ACTIVE_LINK_CLASS } from '../utils';

type Props = {
  items: NavigationItem[];
  labelledBy: string;
};

type SidebarSectionPageProps = {
  item: NavigationItem;
  isActive: boolean;
};

// shadcn gives a sub-item's icon the accent colour; on the filled page on screen it takes the text's colour.
const SUB_BUTTON_CLASS = cn(SIDEBAR_ACTIVE_LINK_CLASS, 'data-active:[&>svg]:text-sidebar-primary-foreground');

// One of a section's pages, indented under the section's item.
function SidebarSectionPage({ item: { label, to, icon: Icon }, isActive }: SidebarSectionPageProps) {
  return (
    <SidebarMenuSubItem>
      <SidebarMenuSubButton
        isActive={isActive}
        render={<NavLink viewTransition to={to} />}
        className={SUB_BUTTON_CLASS}
      >
        <Icon aria-hidden="true" />
        <span>{label}</span>
      </SidebarMenuSubButton>
    </SidebarMenuSubItem>
  );
}

// A section's pages under its item in the sidebar, the page on screen marked. Named by the section's item, so a
// screen reader hears whose pages these are.
function SidebarSectionMenu({ items, labelledBy }: Props) {
  const { pathname } = useLocation();

  return (
    <SidebarMenuSub aria-labelledby={labelledBy}>
      {items.map((item) => (
        <SidebarSectionPage key={item.to} item={item} isActive={isNavigationItemActive(item, pathname)} />
      ))}
    </SidebarMenuSub>
  );
}

export default SidebarSectionMenu;
