import { Link, useLocation } from 'react-router';
import { APP_NAME, MANAGE_ITEMS, NAVIGATION_ITEMS, SETTINGS_ITEM } from '@utils/navigationUtils';
import { BASE_ROUTES_PATHS } from '@application/routes/routesUtils';
import AppLogo from '@components/AppLogo';
import SidebarEdgeToggle from './SidebarEdgeToggle';
import SidebarNavigationEntry from './SidebarNavigationEntry';
import ThemeToggle from './ThemeToggle';
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarMenu,
  SidebarSeparator,
} from '@components/ui/sidebar';

// The logo, a link home.
function SidebarBrand() {
  return (
    <Link
      viewTransition
      to={BASE_ROUTES_PATHS.HOME}
      aria-label={`${APP_NAME} home`}
      className="min-w-0 self-start rounded-md outline-none group-data-[collapsible=icon]:self-center focus-visible:ring-2 focus-visible:ring-ring"
    >
      <AppLogo className="group-data-[collapsible=icon]:hidden" />
      <AppLogo isMarkOnly className="hidden group-data-[collapsible=icon]:flex" />
    </Link>
  );
}

// Desktop navigation: the logo at the top, the four destinations, the manage pages, then Settings and the theme
// toggle in the footer. Adding lives in the page headers (Funkos, a collection, Home), not here. Collapses to icons
// from its edge (SidebarEdgeToggle), never hides; the edge is not draggable.
function AppSidebar() {
  const { pathname } = useLocation();

  return (
    <Sidebar collapsible="icon">
      <SidebarHeader className="gap-3 p-3 group-data-[collapsible=icon]:items-center group-data-[collapsible=icon]:p-2">
        <SidebarBrand />
      </SidebarHeader>
      <SidebarContent>
        <SidebarMenu className="gap-2 p-2 group-data-[collapsible=icon]:items-center">
          {NAVIGATION_ITEMS.map((item) => (
            <SidebarNavigationEntry key={item.to} item={item} isActive={pathname.startsWith(item.to)} size="lg" />
          ))}
        </SidebarMenu>
        <SidebarSeparator />
        <SidebarMenu className="gap-2 p-2 group-data-[collapsible=icon]:items-center">
          {MANAGE_ITEMS.map((item) => (
            <SidebarNavigationEntry key={item.to} item={item} isActive={pathname.startsWith(item.to)} />
          ))}
        </SidebarMenu>
      </SidebarContent>
      <SidebarFooter className="flex-row items-center justify-between group-data-[collapsible=icon]:flex-col">
        <SidebarMenu className="w-auto">
          <SidebarNavigationEntry item={SETTINGS_ITEM} isActive={pathname.startsWith(SETTINGS_ITEM.to)} />
        </SidebarMenu>
        <ThemeToggle />
      </SidebarFooter>
      <SidebarEdgeToggle />
    </Sidebar>
  );
}

export default AppSidebar;
