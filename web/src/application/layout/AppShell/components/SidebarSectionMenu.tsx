import { useLocation } from 'react-router';
import { isNavigationItemActive, type NavigationItem } from '@utils/navigationUtils';
import { SidebarMenuSub } from '@components/ui/sidebar';
import SidebarSectionPage from './SidebarSectionPage';

type Props = {
  items: NavigationItem[];
  label: string;
};

// A section's pages under its item in the sidebar, the page on screen marked. Named "<section> pages", not the
// section's own name, which a catalogue page already gives its grid.
function SidebarSectionMenu({ items, label }: Props) {
  const { pathname } = useLocation();

  return (
    <SidebarMenuSub aria-label={label}>
      {items.map((item) => (
        <SidebarSectionPage key={item.to} item={item} isActive={isNavigationItemActive(item, pathname)} />
      ))}
    </SidebarMenuSub>
  );
}

export default SidebarSectionMenu;
