import { Toaster } from '@components/ui/toast';
import BottomNav from './BottomNav';
import DemoBanner from './DemoBanner';
import NavigationProgress from './NavigationProgress';
import PageOutlet from './PageOutlet';
import TopBar from './TopBar';

// The phone shell's bottom bar height, read by everything that has to clear it.
const PHONE_SHELL_CLASS = 'flex min-h-svh flex-col [--bottom-nav-height:4rem]';

// The phone's shell: the top bar (with the menu), the page, and the bottom tabs.
function PhoneShell() {
  return (
    <div className={PHONE_SHELL_CLASS}>
      <NavigationProgress />
      <DemoBanner />
      <TopBar />
      <main className="@container flex-1 px-4 pt-4 pb-[calc(var(--bottom-nav-height)+env(safe-area-inset-bottom)+1.5rem)]">
        <PageOutlet />
      </main>
      <BottomNav />
      <Toaster />
    </div>
  );
}

export default PhoneShell;
