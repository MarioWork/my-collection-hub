import { useLocation } from 'react-router';
import { cn } from '@utils/classNameUtils';
import { sectionOfPathname, type SectionNavigation } from '@utils/navigationUtils';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@components/ui/collapsible';
import { useSidebarSection } from '../hooks/useSidebarSection';
import MobileMenuLinkList from './MobileMenuLinkList';
import SectionToggleLabel from './SectionToggleLabel';

type Props = {
  sectionNavigation: SectionNavigation;
  onNavigate: () => void;
};

// The section's disclosure button, the same size as the menu's links: icon, name and a chevron at the end.
const TRIGGER_CLASS =
  'flex h-11 w-full min-w-0 items-center gap-3 rounded-lg px-3 font-medium outline-none focus-visible:ring-2 focus-visible:ring-ring [&>svg]:size-5 [&>svg]:shrink-0 [&>svg:last-child]:size-4';
// Its pages, indented behind a line, like the sidebar's.
const PAGES_CLASS = 'ml-5 border-l border-border pl-2';

// One section in the phone menu, like the sidebar's: its item opens and closes its pages (the same state as the
// sidebar) and looks active while one of them is on screen.
function MobileMenuSection({ sectionNavigation: { section, label, icon, pages, managePages }, onNavigate }: Props) {
  const { pathname } = useLocation();
  const { isOpen, setIsOpen } = useSidebarSection(section);
  const isCurrentSection = sectionOfPathname(pathname) === section;
  const triggerId = `menu-section-${section}`;

  return (
    <Collapsible open={isOpen} onOpenChange={setIsOpen} render={<li />}>
      <CollapsibleTrigger id={triggerId} className={cn(TRIGGER_CLASS, isCurrentSection && 'bg-muted')}>
        <SectionToggleLabel icon={icon} label={label} />
      </CollapsibleTrigger>
      <CollapsibleContent>
        <MobileMenuLinkList
          items={[...pages, ...managePages]}
          onNavigate={onNavigate}
          labelledBy={triggerId}
          className={PAGES_CLASS}
        />
      </CollapsibleContent>
    </Collapsible>
  );
}

export default MobileMenuSection;
