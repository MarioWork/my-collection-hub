import type { ReactNode } from 'react';

type Props = {
  label: string;
  children: ReactNode;
};

// One fact of an entry's summary tile: a small label over its value, inside the tile's <dl>.
function SpecRow({ label, children }: Props) {
  return (
    <div className="flex flex-col gap-0.5">
      <dt className="text-xs text-muted-foreground">{label}</dt>
      <dd className="text-sm">{children}</dd>
    </div>
  );
}

export default SpecRow;
