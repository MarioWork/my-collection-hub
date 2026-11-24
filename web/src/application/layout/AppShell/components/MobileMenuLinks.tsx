import { MANAGE_ITEMS, SECTION_NAVIGATION, SETTINGS_ITEM } from '@utils/navigationUtils';
import MobileMenuLinkList from './MobileMenuLinkList';
import MobileMenuSection from './MobileMenuSection';

type Props = {
  onNavigate: () => void;
};

// Each live section as an item that opens and closes its pages, then Images and Settings.
function MobileMenuLinks({ onNavigate }: Props) {
  return (
    <nav aria-label="More" className="flex flex-col gap-3">
      <ul aria-label="Sections" className="flex flex-col gap-1">
        {SECTION_NAVIGATION.map((sectionNavigation) => (
          <MobileMenuSection
            key={sectionNavigation.section}
            sectionNavigation={sectionNavigation}
            onNavigate={onNavigate}
          />
        ))}
      </ul>
      <MobileMenuLinkList items={[...MANAGE_ITEMS, SETTINGS_ITEM]} onNavigate={onNavigate} />
    </nav>
  );
}

export default MobileMenuLinks;
