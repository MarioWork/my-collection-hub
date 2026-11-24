import SegmentedToggle, { type SegmentedOption } from '@components/SegmentedToggle';

type Props<Value extends string> = {
  label: string;
  hint: string;
  options: SegmentedOption<Value>[];
  value: Value;
  onChange: (value: Value) => void;
};

// One way the navigation opens: its title, the choice, and where it applies.
function SidebarPreferenceRow<Value extends string>({ label, hint, options, value, onChange }: Props<Value>) {
  return (
    <div className="flex flex-col gap-2">
      {/* Visible title; the toggle group carries the same name for assistive tech. */}
      <p className="text-sm font-medium">{label}</p>
      <SegmentedToggle label={label} options={options} value={value} onChange={onChange} />
      <p className="text-sm text-muted-foreground">{hint}</p>
    </div>
  );
}

export default SidebarPreferenceRow;
