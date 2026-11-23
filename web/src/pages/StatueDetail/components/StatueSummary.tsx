import type { ReactNode } from 'react';
import type { NamedApiModel, StatueDetailApiModel } from '@app-types/models';
import { Separator } from '@components/ui/separator';
import { formatDateTime } from '@utils/dateUtils';

type Props = {
  statue: StatueDetailApiModel;
  // Beside the name: the Owned / Wishlist icons, Edit and Delete.
  actions: ReactNode;
};

type RowProps = {
  label: string;
  children: ReactNode;
};

const TITLE_ID = 'statue-title';
// What an empty optional fact reads as.
const NOT_SET = '—';

function SpecRow({ label, children }: RowProps) {
  return (
    <div className="flex flex-col gap-0.5">
      <dt className="text-xs text-muted-foreground">{label}</dt>
      <dd className="text-sm">{children}</dd>
    </div>
  );
}

function nameOrDash(row: NamedApiModel | null): string {
  return row?.name ?? NOT_SET;
}

// The statue at a glance, in one tile: the page's one h1 and the actions, then its category, maker, scale and when it
// was added.
function StatueSummary({ statue, actions }: Props) {
  return (
    <section aria-labelledby={TITLE_ID} className="flex flex-col gap-4 rounded-xl border bg-card p-4">
      <div className="flex items-start justify-between gap-3">
        <h1 id={TITLE_ID} className="text-2xl font-semibold tracking-tight text-balance lg:text-3xl">
          {statue.name}
        </h1>
        <div className="flex shrink-0 items-center gap-1">{actions}</div>
      </div>
      <Separator />
      <dl className="grid grid-cols-2 gap-x-4 gap-y-3">
        <SpecRow label="Category">{nameOrDash(statue.category)}</SpecRow>
        <SpecRow label="Maker">{nameOrDash(statue.maker)}</SpecRow>
        <SpecRow label="Scale">{nameOrDash(statue.scale)}</SpecRow>
        <SpecRow label="Added">{formatDateTime(statue.createdAt)}</SpecRow>
      </dl>
    </section>
  );
}

export default StatueSummary;
