import { MANAGE_ITEMS, SECTION_NAVIGATION, SETTINGS_ITEM } from '@utils/navigationUtils';
import MobileMenuLinkList from './MobileMenuLinkList';
import MobileMenuSection from './MobileMenuSection';

type Props = {
  onNavigate: () => void;
};

// Each live section's pages under its name (a group that opens and closes), then Images and Settings.
function MobileMenuLinks({ onNavigate }: Props) {
  return (
    <nav aria-label="More" className="flex flex-col gap-3">
      {SECTION_NAVIGATION.map((sectionNavigation) => (
        <MobileMenuSection
          key={sectionNavigation.section}
          sectionNavigation={sectionNavigation}
          onNavigate={onNavigate}
        />
      ))}
      <MobileMenuLinkList items={[...MANAGE_ITEMS, SETTINGS_ITEM]} onNavigate={onNavigate} />
    </nav>
  );
}

export default MobileMenuLinks;
