import type { EntrySummaryApiModel } from '@app-types/models';
import { FunkoGridDensityUtil } from '@app-types/utility';
import EntryCardFrame from '@components/EntryCardFrame';
import { cn } from '@utils/classNameUtils';

type Props = {
  entry: Pick<EntrySummaryApiModel, 'name' | 'primaryImage'>;
  // The entry's own page.
  to: string;
  // The short facts under the name ("Sideshow · 1:4"); empty ones are left out.
  details: (string | null | undefined)[];
  quantity?: number;
  density?: FunkoGridDensityUtil;
};

// Any section's entry as a grid card: photo, name, then one line of facts. A funko has its own card (FunkoCard) for
// its number, chase and exclusive.
function EntryCard({ entry, to, details, quantity, density = FunkoGridDensityUtil.COMFORTABLE }: Props) {
  const isCompact = density === FunkoGridDensityUtil.COMPACT;
  const detailLine = details.filter((detail) => Boolean(detail)).join(' · ');

  return (
    <EntryCardFrame entry={entry} to={to} quantity={quantity}>
      <span className={cn('text-sm font-medium', isCompact ? 'truncate' : 'line-clamp-2')}>{entry.name}</span>
      {detailLine ? <span className="truncate text-xs text-muted-foreground">{detailLine}</span> : null}
    </EntryCardFrame>
  );
}

export default EntryCard;
