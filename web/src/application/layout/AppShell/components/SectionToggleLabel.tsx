import { ChevronRight, type LucideIcon } from 'lucide-react';

type Props = {
  icon: LucideIcon;
  label: string;
};

// Inside a section's disclosure button (sidebar and phone menu): the section's icon, its name, cut short if it is
// too long, and a chevron that turns while the section is open (the trigger carries data-panel-open). The button
// sizes the icons. In the icon-only sidebar the name stays for screen readers and the chevron hides.
function SectionToggleLabel({ icon: Icon, label }: Props) {
  return (
    <>
      <Icon aria-hidden="true" />
      <span className="truncate group-data-[collapsible=icon]:sr-only">{label}</span>
      <ChevronRight
        aria-hidden="true"
        className="ml-auto group-data-[collapsible=icon]:hidden in-data-panel-open:rotate-90 motion-safe:transition-transform"
      />
    </>
  );
}

export default SectionToggleLabel;
