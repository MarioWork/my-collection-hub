import { useLocation } from 'react-router';
import { isNavigationItemActive, type NavigationItem } from '@utils/navigationUtils';
import { SidebarMenu } from '@components/ui/sidebar';
import SidebarNavigationEntry from './SidebarNavigationEntry';

type Props = {
  items: NavigationItem[];
};

// A section's links in the sidebar, the page on screen marked.
function SidebarSectionMenu({ items }: Props) {
  const { pathname } = useLocation();

  return (
    <SidebarMenu className="gap-2 p-2 group-data-[collapsible=icon]:items-center">
      {items.map((item) => (
        <SidebarNavigationEntry key={item.to} item={item} isActive={isNavigationItemActive(item, pathname)} />
      ))}
    </SidebarMenu>
  );
}

export default SidebarSectionMenu;
