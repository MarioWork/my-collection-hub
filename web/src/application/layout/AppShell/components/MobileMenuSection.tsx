import { ChevronRight } from 'lucide-react';
import type { SectionNavigation } from '@utils/navigationUtils';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@components/ui/collapsible';
import { useSidebarSection } from '../hooks/useSidebarSection';
import MobileMenuLinkList from './MobileMenuLinkList';

type Props = {
  sectionNavigation: SectionNavigation;
  onNavigate: () => void;
};

// The section's name as a disclosure button inside its heading; the chevron turns when the group is open.
const TRIGGER_CLASS =
  'flex h-9 w-full items-center gap-2 rounded-lg px-3 text-xs font-medium text-muted-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring data-panel-open:[&>svg]:rotate-90 [&>svg]:motion-safe:transition-transform';

// One section in the phone menu: its name opens and closes its pages, the same groups and state as the sidebar.
function MobileMenuSection({ sectionNavigation: { section, label, pages, managePages }, onNavigate }: Props) {
  const { isOpen, setIsOpen } = useSidebarSection(section);
  const triggerId = `menu-section-${section}`;

  return (
    <Collapsible
      open={isOpen}
      onOpenChange={setIsOpen}
      render={<section aria-labelledby={triggerId} className="flex flex-col gap-1" />}
    >
      <h2>
        <CollapsibleTrigger id={triggerId} className={TRIGGER_CLASS}>
          <span className="truncate">{label}</span>
          <ChevronRight aria-hidden="true" className="ml-auto size-4 shrink-0" />
        </CollapsibleTrigger>
      </h2>
      <CollapsibleContent>
        <MobileMenuLinkList items={[...pages, ...managePages]} onNavigate={onNavigate} />
      </CollapsibleContent>
    </Collapsible>
  );
}

export default MobileMenuSection;
