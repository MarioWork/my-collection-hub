import { NavLink } from 'react-router';
import { cn } from '@utils/classNameUtils';
import type { NavigationItem } from '@utils/navigationUtils';

type Props = {
  item: NavigationItem;
  onNavigate: () => void;
};

function MobileMenuLink({ item: { label, to, icon: Icon, isExact = false }, onNavigate }: Props) {
  return (
    <NavLink
      viewTransition
      to={to}
      end={isExact}
      onClick={onNavigate}
      className={({ isActive }) =>
        cn(
          'flex h-11 min-w-0 items-center gap-3 rounded-lg px-3 font-medium outline-none focus-visible:ring-2 focus-visible:ring-ring',
          isActive ? 'bg-primary text-primary-foreground' : 'hover:bg-muted',
        )
      }
    >
      <Icon className="size-5 shrink-0" aria-hidden="true" />
      <span className="truncate">{label}</span>
    </NavLink>
  );
}

export default MobileMenuLink;
