import { SidebarStartUtil } from '@app-types/utility';
import { useSidebarStart } from '@hooks/useSidebarStart';
import { SidebarInset, SidebarProvider } from '@components/ui/sidebar';
import { Toaster } from '@components/ui/toast';
import { useCommandPalette } from '../hooks/useCommandPalette';
import AppSidebar from './AppSidebar';
import DemoBanner from './DemoBanner';
import NavigationProgress from './NavigationProgress';
import PageOutlet from './PageOutlet';
import SearchPalette from './SearchPalette';

// shadcn's sidebar is a fixed column; this is as wide as the logo (mark + wordmark), not the 16rem default. A style
// prop, not a class: SidebarProvider sets its own --sidebar-width inline and merges only `style` over it.
// Collapsed, the sidebar is 4rem (shadcn's 3rem left the icons right beside the edge that expands it, so a click
// meant for an icon could open the sidebar instead).
const SIDEBAR_STYLE = { '--sidebar-width': '15rem', '--sidebar-width-icon': '4rem' } as React.CSSProperties;
// The sidebar slides open and shut (200 ms, eased); its menu buttons do not animate their padding, which made the
// labels and icons bounce while the width moved. Reduced motion makes it instant.
const SIDEBAR_MOTION_CLASS =
  '**:data-[slot=sidebar-gap]:ease-out **:data-[slot=sidebar-container]:ease-out **:data-[sidebar=menu-button]:transition-none motion-reduce:**:data-[slot=sidebar-gap]:transition-none motion-reduce:**:data-[slot=sidebar-container]:transition-none';

// The computer's shell: the sidebar beside the page, and the search palette.
function DesktopShell() {
  const palette = useCommandPalette();
  // Read once: the sidebar starts this way, then Ctrl/⌘ B and its edge toggle it for the visit.
  const [sidebarStart] = useSidebarStart();

  return (
    <SidebarProvider
      style={SIDEBAR_STYLE}
      className={SIDEBAR_MOTION_CLASS}
      defaultOpen={sidebarStart === SidebarStartUtil.EXPANDED}
    >
      <NavigationProgress />
      <AppSidebar />
      <SidebarInset>
        <DemoBanner />
        {/* SidebarInset is the <main>; this is only the container-query root. */}
        <PageOutlet className="@container mx-auto w-full max-w-7xl flex-1 p-6" />
      </SidebarInset>
      <SearchPalette isOpen={palette.isOpen} onOpenChange={palette.setIsOpen} />
      <Toaster />
    </SidebarProvider>
  );
}

export default DesktopShell;
