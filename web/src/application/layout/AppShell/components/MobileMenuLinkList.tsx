import type { NavigationItem } from '@utils/navigationUtils';
import MobileMenuLink from './MobileMenuLink';

type Props = {
  items: NavigationItem[];
  onNavigate: () => void;
};

function MobileMenuLinkList({ items, onNavigate }: Props) {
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

export default MobileMenuLinkList;
