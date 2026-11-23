import { MANAGE_ITEMS, SECTION_NAVIGATION, SETTINGS_ITEM, type NavigationItem } from '@utils/navigationUtils';
import MobileMenuLink from './MobileMenuLink';

type Props = {
  onNavigate: () => void;
};

type LinkListProps = {
  items: NavigationItem[];
  onNavigate: () => void;
};

function LinkList({ items, onNavigate }: LinkListProps) {
  return (
    <ul className="flex flex-col gap-1">
      {items.map((item) => (
        <li key={item.to}>
          <MobileMenuLink item={item} onNavigate={onNavigate} />
        </li>
      ))}
    </ul>
  );
}

// Each live section's pages under its name, then Images and Settings.
function MobileMenuLinks({ onNavigate }: Props) {
  return (
    <nav aria-label="More" className="flex flex-col gap-3">
      {SECTION_NAVIGATION.map(({ section, label, pages, managePages }) => (
        <section key={section} aria-labelledby={`menu-section-${section}`} className="flex flex-col gap-1">
          <h2 id={`menu-section-${section}`} className="px-3 text-xs font-medium text-muted-foreground">
            {label}
          </h2>
          <LinkList items={[...pages, ...managePages]} onNavigate={onNavigate} />
        </section>
      ))}
      <LinkList items={[...MANAGE_ITEMS, SETTINGS_ITEM]} onNavigate={onNavigate} />
    </nav>
  );
}

export default MobileMenuLinks;
