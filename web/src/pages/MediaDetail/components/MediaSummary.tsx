import type { ReactNode } from 'react';
import type { MediaTitleDetailApiModel, NamedApiModel } from '@app-types/models';
import { MEDIA_FORMAT_LABELS, MEDIA_TYPE_LABELS } from '@app-types/utility';
import { Separator } from '@components/ui/separator';
import { formatDateTime } from '@utils/dateUtils';

type Props = {
  mediaTitle: MediaTitleDetailApiModel;
  // Beside the name: the Owned / Wishlist icons, Edit and Delete.
  actions: ReactNode;
};

type RowProps = {
  label: string;
  children: ReactNode;
};

const TITLE_ID = 'media-title';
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

function labelOrDash<Value extends string>(value: Value | null, labels: Record<Value, string>): string {
  return value ? labels[value] : NOT_SET;
}

// The title at a glance, in one tile: the page's one h1 and the actions, then its category, type, format, platform,
// year and when it was added.
function MediaSummary({ mediaTitle, actions }: Props) {
  return (
    <section aria-labelledby={TITLE_ID} className="flex flex-col gap-4 rounded-xl border bg-card p-4">
      <div className="flex items-start justify-between gap-3">
        <h1 id={TITLE_ID} className="text-2xl font-semibold tracking-tight text-balance lg:text-3xl">
          {mediaTitle.name}
        </h1>
        <div className="flex shrink-0 items-center gap-1">{actions}</div>
      </div>
      <Separator />
      <dl className="grid grid-cols-2 gap-x-4 gap-y-3">
        <SpecRow label="Category">{nameOrDash(mediaTitle.category)}</SpecRow>
        <SpecRow label="Type">{labelOrDash(mediaTitle.type, MEDIA_TYPE_LABELS)}</SpecRow>
        <SpecRow label="Format">{labelOrDash(mediaTitle.format, MEDIA_FORMAT_LABELS)}</SpecRow>
        <SpecRow label="Platform">{nameOrDash(mediaTitle.platform)}</SpecRow>
        <SpecRow label="Year">{mediaTitle.year ?? NOT_SET}</SpecRow>
        <SpecRow label="Added">{formatDateTime(mediaTitle.createdAt)}</SpecRow>
      </dl>
    </section>
  );
}

export default MediaSummary;
