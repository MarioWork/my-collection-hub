import { useIsDesktop } from '@hooks/useIsDesktop';
import DesktopShell from './components/DesktopShell';
import PhoneShell from './components/PhoneShell';
import SidebarSectionsProvider from './components/SidebarSectionsProvider';

// Viewport breakpoints pick the shell; everything inside <main> uses container queries (@container). The open
// section groups sit above both shells, so the sidebar and the phone menu share them.
function AppShell() {
  const isDesktop = useIsDesktop();

  return <SidebarSectionsProvider>{isDesktop ? <DesktopShell /> : <PhoneShell />}</SidebarSectionsProvider>;
}

export default AppShell;
