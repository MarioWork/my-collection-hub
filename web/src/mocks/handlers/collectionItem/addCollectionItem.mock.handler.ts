import { http } from 'msw/http';
import { delay } from 'msw/utils/delay';
import { MOCK_DELAY } from '@mocks/handlers';
import {
  badRequest,
  conflict,
  created,
  notFound,
  refuseCollectionOfOtherSection,
  refuseTags,
  toItemModel,
} from '@mocks/mockResponses';
import { findEntryRow } from '@mocks/mockEntries';
import { mockStore } from '@mocks/mockStore';
import type { MockItemRow } from '@mocks/mockStore.type';
import { nextId, nowIso } from '@mocks/mockStoreUtils';
import type { CreateCollectionItem } from '@services/collectionItemService/collectionItemService.type';
import { conditionRefusalMessage } from '@utils/itemConditionUtils';
import { DEFAULT_CURRENCY } from '@utils/moneyUtils';

export default (baseUrl: string) => [
  http.post(`${baseUrl}/collections/:collectionId/items`, async ({ params, request }) => {
    await delay(MOCK_DELAY);

    const collection = mockStore.collections.find((candidate) => String(candidate.id) === params.collectionId);

    if (!collection) return notFound('Collection', String(params.collectionId));

    const body = (await request.json()) as CreateCollectionItem;

    const entry = findEntryRow(body.entryId);

    if (!entry) return notFound('Entry', body.entryId);

    const otherSection = refuseCollectionOfOtherSection(collection, entry);

    if (otherSection) return otherSection;

    const conditionRefusal = conditionRefusalMessage(body.condition, collection.section);

    if (conditionRefusal) return badRequest(conditionRefusal);

    const tagIds = [...new Set(body.tagIds ?? [])];

    const refusedTags = refuseTags(tagIds, collection.section);

    if (refusedTags) return refusedTags;

    const existing = mockStore.items.find(
      (item) => item.collectionId === collection.id && item.entryId === body.entryId,
    );

    if (existing) return conflict('This entry is already in the collection', existing.id);

    const row: MockItemRow = {
      id: nextId(mockStore.items),
      collectionId: collection.id,
      entryId: body.entryId,
      quantity: body.quantity,
      condition: body.condition ?? null,
      purchasePriceCents: body.purchasePriceCents ?? null,
      purchaseCurrency: body.purchaseCurrency ?? DEFAULT_CURRENCY,
      purchasedAt: body.purchasedAt ?? null,
      notes: body.notes ?? null,
      tagIds,
      createdAt: nowIso(),
      updatedAt: nowIso(),
    };

    mockStore.items.push(row);

    return created(toItemModel(row));
  }),
];
