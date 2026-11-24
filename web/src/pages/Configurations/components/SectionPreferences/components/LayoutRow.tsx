import type { SegmentedOption } from '@components/SegmentedToggle';
import SegmentedToggle from '@components/SegmentedToggle';

type Props<Value extends string> = {
  label: string;
  options: SegmentedOption<Value>[];
  value: Value;
  onChange: (value: Value) => void;
};

// One list's layout: a visible title over the choices, the toggle group carrying the same name for assistive tech.
function LayoutRow<Value extends string>({ label, options, value, onChange }: Props<Value>) {
  return (
    <div className="flex flex-col gap-2">
      <p className="text-sm font-medium">{label}</p>
      <SegmentedToggle label={label} options={options} value={value} onChange={onChange} />
    </div>
  );
}

export default LayoutRow;
