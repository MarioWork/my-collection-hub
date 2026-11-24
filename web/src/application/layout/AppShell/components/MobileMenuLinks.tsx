import { MANAGE_ITEMS, SETTINGS_ITEM } from '@utils/navigationUtils';
import { useSectionNavigation } from '@hooks/useSectionNavigation';
import MobileMenuLinkList from './MobileMenuLinkList';
import MobileMenuSection from './MobileMenuSection';

type Props = {
  onNavigate: () => void;
};

// Each shown section (Settings) as an item that opens and closes its pages, then Images and Settings.
function MobileMenuLinks({ onNavigate }: Props) {
  const sectionNavigation = useSectionNavigation();

  return (
    <nav aria-label="More" className="flex flex-col gap-3">
      <ul aria-label="Sections" className="flex flex-col gap-1">
        {sectionNavigation.map((section) => (
          <MobileMenuSection key={section.section} sectionNavigation={section} onNavigate={onNavigate} />
        ))}
      </ul>
      <MobileMenuLinkList items={[...MANAGE_ITEMS, SETTINGS_ITEM]} onNavigate={onNavigate} />
    </nav>
  );
}

export default MobileMenuLinks;
