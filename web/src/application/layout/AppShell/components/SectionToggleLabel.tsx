import { ChevronRight } from 'lucide-react';

type Props = {
  label: string;
};

// Inside a section's disclosure button (sidebar and phone menu): the name, cut short if it is too long, and a
// chevron that turns while the group is open (the trigger carries data-panel-open).
function SectionToggleLabel({ label }: Props) {
  return (
    <>
      <span className="truncate">{label}</span>
      <ChevronRight
        aria-hidden="true"
        className="ml-auto size-4 shrink-0 in-data-panel-open:rotate-90 motion-safe:transition-transform"
      />
    </>
  );
}

export default SectionToggleLabel;
