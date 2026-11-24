import { cn } from '@utils/classNameUtils';
import type { NavigationItem } from '@utils/navigationUtils';
import MobileMenuLink from './MobileMenuLink';

type Props = {
  items: NavigationItem[];
  onNavigate: () => void;
  // The id of what names the list: a section's disclosure button.
  labelledBy?: string;
  className?: string;
};

function MobileMenuLinkList({ items, onNavigate, labelledBy, className }: Props) {
  return (
    <ul aria-labelledby={labelledBy} className={cn('flex flex-col gap-1', className)}>
      {items.map((item) => (
        <li key={item.to}>
          <MobileMenuLink item={item} onNavigate={onNavigate} />
        </li>
      ))}
    </ul>
  );
}

export default MobileMenuLinkList;
