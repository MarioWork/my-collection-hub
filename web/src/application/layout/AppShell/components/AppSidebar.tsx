import { Link, useLocation } from 'react-router';
import { APP_NAME, GLOBAL_ITEMS, isNavigationItemActive, MANAGE_ITEMS, SETTINGS_ITEM } from '@utils/navigationUtils';
import { useSectionNavigation } from '@hooks/useSectionNavigation';
import { BASE_ROUTES_PATHS } from '@application/routes/routesUtils';
import AppLogo from '@components/AppLogo';
import SidebarDivider from './SidebarDivider';
import SidebarEdgeToggle from './SidebarEdgeToggle';
import SidebarNavigationEntry from './SidebarNavigationEntry';
import SidebarSectionItem from './SidebarSectionItem';
import ThemeToggle from './ThemeToggle';
import { Sidebar, SidebarContent, SidebarFooter, SidebarHeader, SidebarMenu } from '@components/ui/sidebar';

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

// Desktop navigation: the logo at the top, Home and Search, then each shown section (Settings) as an item that opens
// its pages, the pages outside every section (Images), and Settings and the theme toggle in the footer. Adding lives in
// the page headers (a section's home, its list, a collection), not here. Collapses to icons from its edge
// (SidebarEdgeToggle), never hides; the edge is not draggable.
function AppSidebar() {
  const { pathname } = useLocation();
  const sectionNavigation = useSectionNavigation();

  return (
    <Sidebar collapsible="icon">
      <SidebarHeader className="gap-3 p-3 group-data-[collapsible=icon]:items-center group-data-[collapsible=icon]:p-2">
        <SidebarBrand />
      </SidebarHeader>
      <SidebarContent>
        <SidebarMenu className="gap-2 p-2 group-data-[collapsible=icon]:items-center">
          {GLOBAL_ITEMS.map((item) => (
            <SidebarNavigationEntry
              key={item.to}
              item={item}
              isActive={isNavigationItemActive(item, pathname)}
              size="lg"
            />
          ))}
        </SidebarMenu>
        <SidebarDivider />
        <SidebarMenu aria-label="Sections" className="gap-2 p-2 group-data-[collapsible=icon]:items-center">
          {sectionNavigation.map((section) => (
            <SidebarSectionItem key={section.section} sectionNavigation={section} />
          ))}
        </SidebarMenu>
        <SidebarDivider />
        <SidebarMenu className="gap-2 p-2 group-data-[collapsible=icon]:items-center">
          {MANAGE_ITEMS.map((item) => (
            <SidebarNavigationEntry key={item.to} item={item} isActive={isNavigationItemActive(item, pathname)} />
          ))}
        </SidebarMenu>
      </SidebarContent>
      <SidebarFooter className="flex-row items-center justify-between group-data-[collapsible=icon]:flex-col">
        <SidebarMenu className="w-auto">
          <SidebarNavigationEntry item={SETTINGS_ITEM} isActive={isNavigationItemActive(SETTINGS_ITEM, pathname)} />
        </SidebarMenu>
        <ThemeToggle />
      </SidebarFooter>
      <SidebarEdgeToggle />
    </Sidebar>
  );
}

export default AppSidebar;
