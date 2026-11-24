import type { ReactNode } from 'react';
import { Link } from 'react-router';
import type { CollectionStatsApiModel } from '@app-types/models';
import { Badge } from '@components/ui/badge';
import { Card, CardAction, CardContent, CardDescription, CardHeader, CardTitle } from '@components/ui/card';
import { CARD_HOVER_CLASS } from '@utils/cardUtils';
import { cn } from '@utils/classNameUtils';
import { countWord } from '@utils/countUtils';
import { formatCents } from '@utils/moneyUtils';
import { useSectionPaths } from '@hooks/useSectionPaths';

type Props = {
  // The collection's name, default flag and totals: a full collection or its row in the stats.
  collection: CollectionStatsApiModel;
  // Under the name, e.g. the collection's notes.
  description?: ReactNode;
  // The ⋯ menu, top right, above the card-wide link.
  menu?: ReactNode;
  // The smaller card (Home's overview): tighter spacing, and the counts wrap.
  isCompact?: boolean;
  className?: string;
};

// One collection as a card: its name links the whole card to its items, then the counts and the total.
function CollectionSummaryCard({ collection, description, menu, isCompact = false, className }: Props) {
  const sectionPaths = useSectionPaths();

  return (
    <Card size={isCompact ? 'sm' : 'default'} className={cn(CARD_HOVER_CLASS, className)}>
      <CardHeader>
        <CardTitle>
          <Link
            viewTransition
            to={sectionPaths.collections.detail(String(collection.id))}
            className="outline-none after:absolute after:inset-0 after:rounded-xl"
          >
            {collection.name}
          </Link>
          {collection.isDefault ? <Badge className="ml-2 align-middle">Default</Badge> : null}
        </CardTitle>
        {description ? <CardDescription>{description}</CardDescription> : null}
        {menu ? <CardAction className="relative z-10">{menu}</CardAction> : null}
      </CardHeader>
      <CardContent className={cn('flex text-sm tabular-nums', isCompact ? 'flex-wrap gap-x-4 gap-y-1' : 'gap-4')}>
        <span>
          <strong>{collection.itemCount}</strong> {countWord(collection.itemCount, 'item', 'items')}
        </span>
        <span>
          <strong>{collection.totalQuantity}</strong> {countWord(collection.totalQuantity, 'piece', 'pieces')}
        </span>
        <span>
          <strong>{formatCents(collection.totalSpentCents)}</strong> total
        </span>
      </CardContent>
    </Card>
  );
}

export default CollectionSummaryCard;
