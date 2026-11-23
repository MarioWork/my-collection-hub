import type { EntryId, TagId } from '@app-types/models';
import type { CreateCollectionItem } from '@services/collectionItemService/collectionItemService.type';

const NEW_ITEM_QUANTITY = 1;

// An entry filed in a collection without details yet: one copy, nothing else known. Add, Edit and the entry page's
// collection buttons all start an item this way.
export function newItemPayload(entryId: EntryId, tagIds: TagId[] = []): CreateCollectionItem {
  return {
    entryId,
    quantity: NEW_ITEM_QUANTITY,
    condition: null,
    purchasePriceCents: null,
    purchaseCurrency: undefined,
    purchasedAt: null,
    notes: null,
    tagIds,
  };
}
