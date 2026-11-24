import { useState, ViewTransition } from 'react';
import type { CollectionItemApiModel } from '@app-types/models';
import { ITEM_CONDITION_LABELS } from '@app-types/utility';
import EntryDeleteDialog from '@components/EntryDeleteDialog';
import FoldPanel from '@components/FoldPanel';
import FoldToggle from '@components/FoldToggle';
import { useItemActions } from '@hooks/useItemActions';
import { cn } from '@utils/classNameUtils';
import { formatCents } from '@utils/moneyUtils';
import { DIMMABLE_CLASS, DIMMED_CLASS, FADE_IN_CLASS, LIST_ITEM_TRANSITION_CLASS } from '@utils/motionUtils';
import MembershipActions from './components/MembershipActions';
import MembershipDetails from './components/MembershipDetails';

type Props = {
  items: CollectionItemApiModel[];
  // Removing its only collection's copy: the page asks to delete the entry instead.
  onLastCopy: () => void;
};

type RowProps = {
  item: CollectionItemApiModel;
  isBusy: boolean;
  isOpenAtStart: boolean;
  onRemove: (item: CollectionItemApiModel) => void;
};

const HEADING_ID = 'memberships-heading';
const FIRST_ROW_INDEX = 0;
const ROW_ID_PREFIX = 'membership';
const SUMMARY_SEPARATOR = ' · ';

// A folded row's quick look, beside the collection's name: "×2 · Mint in box · 14,99 € · Box 3".
function quickLook(item: CollectionItemApiModel): string {
  const condition = item.condition ? ITEM_CONDITION_LABELS[item.condition] : undefined;
  const price =
    item.purchasePriceCents === null ? undefined : formatCents(item.purchasePriceCents, item.purchaseCurrency);
  const parts = [`×${item.quantity}`, condition, price, ...item.tags.map((tag) => tag.name)];

  return parts.filter((part) => part !== undefined).join(SUMMARY_SEPARATOR);
}

// One collection the entry is in, as an accordion row: folded, the name and a quick look; unfolded, every detail
// including the notes. The ⋯ menu (edit, remove) stays on the row either way. The first row starts unfolded.
function MembershipRow({ item, isBusy, isOpenAtStart, onRemove }: RowProps) {
  const [isOpen, setIsOpen] = useState(isOpenAtStart);
  const idPrefix = `${ROW_ID_PREFIX}-${item.id}`;
  const panelId = `${idPrefix}-panel`;

  return (
    <li
      className={cn('flex flex-col py-2 first:pt-0 last:pb-0', FADE_IN_CLASS, DIMMABLE_CLASS, isBusy && DIMMED_CLASS)}
    >
      <div className="flex items-center justify-between gap-2">
        <FoldToggle
          headingId={`${idPrefix}-heading`}
          panelId={panelId}
          title={item.collection.name}
          isOpen={isOpen}
          summary={quickLook(item)}
          onToggle={() => setIsOpen(!isOpen)}
        />
        <MembershipActions item={item} isBusy={isBusy} onRemove={onRemove} />
      </div>
      <FoldPanel id={panelId} isOpen={isOpen}>
        <MembershipDetails item={item} />
      </FoldPanel>
    </li>
  );
}

// The collections this entry (a funko, a statue) sits in: one tile, a compact row per collection divided by hairlines. Removal is
// undoable from the toast. It may shrink (min-h-0): beside the gallery it fills what is left of the screen and its
// list scrolls inside it instead of the page.
function EntryMemberships({ items, onLastCopy }: Props) {
  const { busyItemId, remove, lastCopyItem, dismissLastCopy } = useItemActions();
  const isLastCopy = items.length === 1;
  const removeCopy = isLastCopy ? onLastCopy : remove;

  return (
    <section aria-labelledby={HEADING_ID} className="flex min-h-0 flex-col gap-3 rounded-xl border bg-card p-4">
      <h2 id={HEADING_ID} className="text-lg font-semibold">
        Collections
      </h2>
      {/* Never empty: an entry exists only while it has a copy in a collection. */}
      <ul className="-mr-3 -ml-1 flex min-h-0 flex-col divide-y overflow-y-auto pr-3 pl-1">
        {items.map((item, index) => (
          <ViewTransition key={item.id} default={LIST_ITEM_TRANSITION_CLASS}>
            <MembershipRow
              item={item}
              isBusy={busyItemId === item.id}
              isOpenAtStart={index === FIRST_ROW_INDEX}
              onRemove={removeCopy}
            />
          </ViewTransition>
        ))}
      </ul>
      {lastCopyItem ? (
        <EntryDeleteDialog
          key={lastCopyItem.id}
          entry={lastCopyItem.entry}
          isOpen
          isLastCopy
          onClose={dismissLastCopy}
        />
      ) : null}
    </section>
  );
}

export default EntryMemberships;
