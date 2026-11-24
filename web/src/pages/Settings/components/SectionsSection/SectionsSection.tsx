import { flushSync } from 'react-dom';
import type { SectionUtil } from '@app-types/utility';
import { useSectionPreferences } from '@hooks/useSectionPreferences';
import { isLastShownSection, moveSection, showSection } from '@utils/sectionPreferenceUtils';
import SettingsSection from '../SettingsSection';
import SectionPreferenceRow from './components/SectionPreferenceRow';

const LIST_LABEL = 'Sections';

// Which sections show, and their order, everywhere sections are listed: the sidebar, the phone menu and bottom bar,
// Home and the search. A hidden section's pages stay at their address and nothing in it is deleted. Kept on this
// device.
function SectionsSection() {
  const [preferences, setPreferences] = useSectionPreferences();

  const changeShown = (section: SectionUtil, isShown: boolean) => {
    setPreferences(showSection(preferences, section, isShown));
  };

  // Rendered at once, so the row's button is in its new place when it takes the focus back.
  const move = (section: SectionUtil, offset: number) => {
    flushSync(() => setPreferences(moveSection(preferences, section, offset)));
  };

  return (
    <SettingsSection
      title="Sections"
      description="Hidden sections leave the sidebar, the menu, Home and search; their pages stay at their address. At least one stays shown."
    >
      <ul aria-label={LIST_LABEL} className="flex flex-col divide-y">
        {preferences.map(({ section, isShown }, index) => (
          <SectionPreferenceRow
            key={section}
            section={section}
            isShown={isShown}
            isFirst={index === 0}
            isLast={index === preferences.length - 1}
            isLastShown={isLastShownSection(preferences, section)}
            onShowChange={changeShown}
            onMove={move}
          />
        ))}
      </ul>
    </SettingsSection>
  );
}

export default SectionsSection;
