import type { ReactNode } from 'react';
import type { LegoSetDetailApiModel } from '@app-types/models';
import { Separator } from '@components/ui/separator';
import { formatDateTime } from '@utils/dateUtils';
import { formatPieceCount } from '../legoSetDetailUtils';

type Props = {
  legoSet: LegoSetDetailApiModel;
  // Beside the name: the Owned / Wishlist icons, Edit and Delete.
  actions: ReactNode;
};

type RowProps = {
  label: string;
  children: ReactNode;
};

const TITLE_ID = 'lego-set-title';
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

// The set at a glance, in one tile: the page's one h1 and the actions, then its theme, set number, pieces, year and
// when it was added.
function LegoSetSummary({ legoSet, actions }: Props) {
  return (
    <section aria-labelledby={TITLE_ID} className="flex flex-col gap-4 rounded-xl border bg-card p-4">
      <div className="flex items-start justify-between gap-3">
        <h1 id={TITLE_ID} className="text-2xl font-semibold tracking-tight text-balance lg:text-3xl">
          {legoSet.name}
        </h1>
        <div className="flex shrink-0 items-center gap-1">{actions}</div>
      </div>
      <Separator />
      <dl className="grid grid-cols-2 gap-x-4 gap-y-3">
        <SpecRow label="Theme">{legoSet.category?.name ?? NOT_SET}</SpecRow>
        <SpecRow label="Set number">{legoSet.setNumber ?? NOT_SET}</SpecRow>
        <SpecRow label="Pieces">{formatPieceCount(legoSet.pieceCount) ?? NOT_SET}</SpecRow>
        <SpecRow label="Year">{legoSet.year ?? NOT_SET}</SpecRow>
        <SpecRow label="Added">{formatDateTime(legoSet.createdAt)}</SpecRow>
      </dl>
    </section>
  );
}

export default LegoSetSummary;
