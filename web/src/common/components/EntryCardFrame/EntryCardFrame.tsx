import type { ReactNode } from 'react';
import { Link } from 'react-router';
import type { EntrySummaryApiModel } from '@app-types/models';
import EntryImage from '@components/EntryImage';
import { Badge } from '@components/ui/badge';

// The image's width per grid column count (EntryGrid); the browser picks the image size from it.
const CARD_SIZES = '(min-width: 1536px) 15vw, (min-width: 1024px) 22vw, (min-width: 640px) 30vw, 45vw';

type FramedEntry = Pick<EntrySummaryApiModel, 'name' | 'primaryImage'>;

type Props = {
  entry: FramedEntry;
  // The entry's own page, which the whole card opens.
  to: string;
  // "×N" in the image's bottom-right corner, only for more than one copy.
  quantity?: number;
  // What sits in the image's top-left corner (chase and exclusive badges, an item's collection).
  imageCorner?: ReactNode;
  // The text lines under the image.
  children: ReactNode;
};

// The grid card's shell, shared by every section's cards (a funko, a statue, an item): the whole card is a link to
// the entry, the image first with its corner badges, the caption under it. Hover and keyboard focus outline the image
// in the primary colour, like the collection cards.
function EntryCardFrame({ entry, to, quantity, imageCorner, children }: Props) {
  const hasExtraCopies = quantity !== undefined && quantity > 1;

  return (
    <Link
      viewTransition
      to={to}
      className="group flex flex-col gap-2 rounded-xl outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
    >
      <div className="relative aspect-3/4 overflow-hidden rounded-xl bg-card shadow-xs transition-shadow group-hover:ring-2 group-hover:ring-primary group-focus-visible:ring-2 group-focus-visible:ring-primary motion-reduce:transition-none">
        <EntryImage image={entry.primaryImage} alt={entry.name} sizes={CARD_SIZES} className="size-full" />
        {imageCorner}
        {hasExtraCopies ? (
          <Badge className="absolute right-2 bottom-2" variant="default">
            ×{quantity}
          </Badge>
        ) : null}
      </div>
      <div className="flex min-w-0 flex-col gap-0.5 px-0.5">{children}</div>
    </Link>
  );
}

export default EntryCardFrame;
