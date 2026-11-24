import { useState } from 'react';
import { useFetcher } from 'react-router';
import type { CollectionId, CollectionItemApiModel } from '@app-types/models';
import { HttpVerbsUtil, type JSONResponseUtil } from '@app-types/utility';
import { isLastCopyFailure } from '@utils/lastCopyUtils';
import { useActionToast } from '@hooks/useActionToast';
import type { CreateCollectionItem } from '@services/collectionItemService/collectionItemService.type';
import { createFormData } from '@utils/formDataUtils';
import { useSectionPaths } from '@hooks/useSectionPaths';

type PendingKind = 'move' | 'remove' | 'restore';

type Pending = { kind: PendingKind; item: CollectionItemApiModel };

const SUCCESS_MESSAGE_MAP: Record<PendingKind, (name: string) => string> = {
  move: (name) => `Moved ${name}`,
  remove: (name) => `Removed ${name}`,
  restore: (name) => `Put ${name} back`,
};

// Everything the removed item had, so Undo re-adds it as it was.
function toSnapshot(item: CollectionItemApiModel): CreateCollectionItem {
  return {
    entryId: item.entry.id,
    quantity: item.quantity,
    condition: item.condition,
    purchasePriceCents: item.purchasePriceCents,
    purchaseCurrency: item.purchaseCurrency,
    purchasedAt: item.purchasedAt,
    notes: item.notes,
    tagIds: item.tags.map((tag) => tag.id),
  };
}

// Move and remove for the items of a list, owned by the list itself: a row that is removed unmounts before its
// own fetcher settles, so the toast (and its Undo) must live one level up, in something that stays on screen. A
// removal of an entry's last copy comes back as `lastCopyItem`, for the list to ask about deleting the entry.
export function useItemActions() {
  const sectionPaths = useSectionPaths();

  const fetcher = useFetcher<JSONResponseUtil>();
  const [pending, setPending] = useState<Pending | null>(null);
  const [lastSettled, setLastSettled] = useState<JSONResponseUtil | undefined>(undefined);
  const [lastCopyItem, setLastCopyItem] = useState<CollectionItemApiModel | undefined>(undefined);
  const busyItemId = fetcher.state === 'idle' ? undefined : pending?.item.id;

  // A removal refused because it was the entry's last copy: that item, until its dialog closes. Derived during
  // render, keyed on the settled answer.
  if (fetcher.state === 'idle' && fetcher.data !== lastSettled) {
    setLastSettled(fetcher.data);
    if (isLastCopyFailure(fetcher.data) && pending) setLastCopyItem(pending.item);
  }

  const restore = (item: CollectionItemApiModel) => {
    setPending({ kind: 'restore', item });
    void fetcher.submit(createFormData({ item: toSnapshot(item) }), {
      method: HttpVerbsUtil.POST,
      action: sectionPaths.collections.restoreItem(String(item.collection.id)),
    });
  };

  const move = (item: CollectionItemApiModel, toCollectionId: CollectionId) => {
    setPending({ kind: 'move', item });
    void fetcher.submit(createFormData({ toCollectionId }), {
      method: HttpVerbsUtil.POST,
      action: sectionPaths.collections.moveItem(String(item.collection.id), String(item.id)),
    });
  };

  const remove = (item: CollectionItemApiModel) => {
    setPending({ kind: 'remove', item });
    void fetcher.submit(null, {
      method: HttpVerbsUtil.DELETE,
      action: sectionPaths.collections.deleteItem(String(item.collection.id), String(item.id)),
    });
  };

  useActionToast(fetcher, {
    successMessage: () => (pending ? SUCCESS_MESSAGE_MAP[pending.kind](pending.item.entry.name) : 'Done'),
    undo: pending?.kind === 'remove' ? { onUndo: () => restore(pending.item) } : undefined,
  });

  return { busyItemId, move, remove, lastCopyItem, dismissLastCopy: () => setLastCopyItem(undefined) };
}
