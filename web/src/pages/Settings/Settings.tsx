import { useLoaderData } from 'react-router';
import { PAGE_ICONS } from '@utils/navigationUtils';
import type { LoaderDataUtil } from '@app-types/utility';
import PageHeader from '@components/PageHeader';
import AboutSection from './components/AboutSection';
import AppearanceSection from './components/AppearanceSection';
import ConfigurationSection from './components/ConfigurationSection';
import DataSection from './components/DataSection';
import ImageViewSection from './components/ImageViewSection';
import SectionsSection from './components/SectionsSection';
import SecuritySection from './components/SecuritySection';
import ShortcutsSection from './components/ShortcutsSection';
import type { loader } from './settingsLoader';

function Settings() {
  const { passkeys } = useLoaderData<LoaderDataUtil<typeof loader>>();

  return (
    <div className="flex flex-col gap-4">
      <PageHeader icon={PAGE_ICONS.SETTINGS} title="Settings" />
      <div className="flex flex-col gap-4">
        <AppearanceSection />
        <SectionsSection />
        <ImageViewSection />
        <SecuritySection passkeys={passkeys} />
        <ConfigurationSection />
        <DataSection />
        <ShortcutsSection />
        <AboutSection />
      </div>
    </div>
  );
}

export default Settings;
