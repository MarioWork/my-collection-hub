import type { EntrySummaryApiModel } from '@app-types/models';
import { EntryGridDensityUtil, type CardDetailsUtil } from '@app-types/utility';
import EntryCardFrame from '@components/EntryCardFrame';
import { cn } from '@utils/classNameUtils';

// What the card shows of an entry: its name and its image.
type CardEntry = Pick<EntrySummaryApiModel, 'name' | 'primaryImage'>;

type Props = {
  entry: CardEntry;
  // The entry's own page.
  to: string;
  // The short facts under the name ("Sideshow · 1:4"); empty ones are left out.
  details: CardDetailsUtil;
  quantity?: number;
  density?: EntryGridDensityUtil;
};

// Any section's entry as a grid card: image, name, then one line of facts. A funko has its own card (FunkoCard) for
// its number, chase and exclusive.
function EntryCard({ entry, to, details, quantity, density = EntryGridDensityUtil.COMFORTABLE }: Props) {
  const isCompact = density === EntryGridDensityUtil.COMPACT;
  const detailLine = details.filter((detail) => Boolean(detail)).join(' · ');

  return (
    <EntryCardFrame entry={entry} to={to} quantity={quantity}>
      <span className={cn('text-sm font-medium', isCompact ? 'truncate' : 'line-clamp-2')}>{entry.name}</span>
      {detailLine ? <span className="truncate text-xs text-muted-foreground">{detailLine}</span> : null}
    </EntryCardFrame>
  );
}

export default EntryCard;
