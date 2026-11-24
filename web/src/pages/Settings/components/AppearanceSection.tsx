import { ChevronsDownUp, ChevronsUpDown, PanelLeftClose, PanelLeftOpen } from 'lucide-react';
import { SidebarSectionsStartUtil, SidebarStartUtil } from '@app-types/utility';
import type { SegmentedOption } from '@components/SegmentedToggle';
import ThemeSwitcher from '@components/ThemeSwitcher';
import { useSidebarSectionsStart } from '@hooks/useSidebarSectionsStart';
import { useSidebarStart } from '@hooks/useSidebarStart';
import SettingsSection from './SettingsSection';
import SidebarPreferenceRow from './SidebarPreferenceRow';

const SIDEBAR_START_OPTIONS: SegmentedOption<SidebarStartUtil>[] = [
  { value: SidebarStartUtil.EXPANDED, label: 'Expanded', icon: PanelLeftOpen },
  { value: SidebarStartUtil.COLLAPSED, label: 'Collapsed', icon: PanelLeftClose },
];

const SIDEBAR_SECTIONS_OPTIONS: SegmentedOption<SidebarSectionsStartUtil>[] = [
  { value: SidebarSectionsStartUtil.COLLAPSED, label: 'Start collapsed', icon: ChevronsDownUp },
  { value: SidebarSectionsStartUtil.EXPANDED, label: 'Start expanded', icon: ChevronsUpDown },
];

// The theme, how the sidebar opens on a computer (phones have no sidebar), and how its section groups open (in the
// sidebar and the phone menu). All stay on this device.
function AppearanceSection() {
  const [sidebarStart, setSidebarStart] = useSidebarStart();
  const [sidebarSectionsStart, setSidebarSectionsStart] = useSidebarSectionsStart();

  return (
    <SettingsSection title="Appearance" description="System follows your device and switches with it.">
      <ThemeSwitcher />
      <SidebarPreferenceRow
        label="Sidebar starts"
        hint="On a computer, each time the app opens."
        options={SIDEBAR_START_OPTIONS}
        value={sidebarStart}
        onChange={setSidebarStart}
      />
      <SidebarPreferenceRow
        label="Sidebar sections"
        hint="In the sidebar and the phone menu. The section you are in always opens."
        options={SIDEBAR_SECTIONS_OPTIONS}
        value={sidebarSectionsStart}
        onChange={setSidebarSectionsStart}
      />
    </SettingsSection>
  );
}

export default AppearanceSection;
