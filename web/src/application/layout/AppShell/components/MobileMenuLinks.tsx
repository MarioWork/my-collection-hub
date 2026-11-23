import { MANAGE_ITEMS, SETTINGS_ITEM, type NavigationItem } from '@utils/navigationUtils';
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

// The manage pages and Settings.
function MobileMenuLinks({ onNavigate }: Props) {
  return (
    <nav aria-label="More" className="flex flex-col gap-3">
      <LinkList items={[...MANAGE_ITEMS, SETTINGS_ITEM]} onNavigate={onNavigate} />
    </nav>
  );
}

export default MobileMenuLinks;
