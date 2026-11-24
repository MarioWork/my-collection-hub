import { cn } from '@utils/classNameUtils';
import type { SectionNavigation } from '@utils/navigationUtils';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@components/ui/collapsible';
import { useIsCurrentSection } from '../hooks/useIsCurrentSection';
import { useSidebarSection } from '../hooks/useSidebarSection';
import { sectionPagesLabel } from '../utils';
import MobileMenuLinkList from './MobileMenuLinkList';
import SectionToggleLabel from './SectionToggleLabel';

type Props = {
  sectionNavigation: SectionNavigation;
  onNavigate: () => void;
};

// The section's disclosure button, the same size as the menu's links: icon, name and a chevron at the end.
const TRIGGER_CLASS =
  'flex h-11 w-full min-w-0 items-center gap-3 rounded-lg px-3 font-medium outline-none focus-visible:ring-2 focus-visible:ring-ring [&>svg]:size-5 [&>svg]:shrink-0 [&>svg:last-child]:size-4';
// The section of the page on screen: a grey fill and bolder text, like the sidebar's.
const CURRENT_SECTION_CLASS = 'bg-muted font-semibold';
// Its pages, indented behind a line, like the sidebar's.
const PAGES_CLASS = 'ml-5 border-l border-border pl-2';

// One section in the phone menu, like the sidebar's: its item opens and closes its pages (the same state as the
// sidebar) and looks active while one of them is on screen.
function MobileMenuSection({ sectionNavigation: { section, label, icon, pages, managePages }, onNavigate }: Props) {
  const { isOpen, setIsOpen } = useSidebarSection(section);
  const isCurrentSection = useIsCurrentSection(section);

  return (
    <Collapsible open={isOpen} onOpenChange={setIsOpen} render={<li />}>
      <CollapsibleTrigger
        aria-current={isCurrentSection ? 'true' : undefined}
        className={cn(TRIGGER_CLASS, isCurrentSection && CURRENT_SECTION_CLASS)}
      >
        <SectionToggleLabel icon={icon} label={label} />
      </CollapsibleTrigger>
      <CollapsibleContent>
        <MobileMenuLinkList
          items={[...pages, ...managePages]}
          onNavigate={onNavigate}
          label={sectionPagesLabel(label)}
          className={PAGES_CLASS}
        />
      </CollapsibleContent>
    </Collapsible>
  );
}

export default MobileMenuSection;
