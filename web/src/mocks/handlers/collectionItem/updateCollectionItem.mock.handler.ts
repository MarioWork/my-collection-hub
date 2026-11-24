import { http, HttpResponse } from 'msw/http';
import { delay } from 'msw/utils/delay';
import { MOCK_DELAY } from '@mocks/handlers';
import { lastCopyOfItemRefusal } from '@mocks/mockCopies';
import {
  badRequest,
  conflict,
  noContent,
  notFound,
  refuseCollectionOfOtherSection,
  refuseTags,
  toItemModel,
} from '@mocks/mockResponses';
import { findEntryRow } from '@mocks/mockEntries';
import { mockStore } from '@mocks/mockStore';
import { nowIso } from '@mocks/mockStoreUtils';
import { conditionRefusalMessage } from '@utils/itemConditionUtils';
import type {
  MoveCollectionItem,
  UpdateCollectionItem,
} from '@services/collectionItemService/collectionItemService.type';

function findItem(
  collectionId: string | readonly string[] | undefined,
  itemId: string | readonly string[] | undefined,
) {
  return mockStore.items.find((item) => String(item.id) === itemId && String(item.collectionId) === collectionId);
}

export default (baseUrl: string) => [
  http.patch(`${baseUrl}/collections/:collectionId/items/:itemId`, async ({ params, request }) => {
    await delay(MOCK_DELAY);

    const row = findItem(params.collectionId, params.itemId);

    if (!row) return notFound('Collection item', String(params.itemId));

    const { tagIds, ...fields } = (await request.json()) as UpdateCollectionItem;

    const entry = findEntryRow(row.entryId);

    if (!entry) return notFound('Entry', row.entryId);

    const conditionRefusal = conditionRefusalMessage(fields.condition, entry.section);

    if (conditionRefusal) return badRequest(conditionRefusal);

    const refusedTags = refuseTags(tagIds ?? [], entry.section);

    if (refusedTags) return refusedTags;

    Object.assign(row, fields, tagIds ? { tagIds: [...new Set(tagIds)] } : {}, { updatedAt: nowIso() });

    return HttpResponse.json(toItemModel(row));
  }),
  http.post(`${baseUrl}/collections/:collectionId/items/:itemId/move`, async ({ params, request }) => {
    await delay(MOCK_DELAY);

    const row = findItem(params.collectionId, params.itemId);

    if (!row) return notFound('Collection item', String(params.itemId));

    const { toCollectionId } = (await request.json()) as MoveCollectionItem;

    if (toCollectionId === row.collectionId) return badRequest('The item is already in that collection');
    const target = mockStore.collections.find((collection) => collection.id === toCollectionId);

    if (!target) return notFound('Collection', toCollectionId);

    const entry = findEntryRow(row.entryId);

    if (!entry) return notFound('Entry', row.entryId);

    const otherSection = refuseCollectionOfOtherSection(target, entry);

    if (otherSection) return otherSection;

    const clash = mockStore.items.find((item) => item.collectionId === toCollectionId && item.entryId === row.entryId);

    if (clash) return conflict('This entry is already in the collection', clash.id);

    row.collectionId = toCollectionId;
    row.updatedAt = nowIso();

    return HttpResponse.json(toItemModel(row));
  }),
  http.delete(`${baseUrl}/collections/:collectionId/items/:itemId`, async ({ params }) => {
    await delay(MOCK_DELAY);

    const index = mockStore.items.findIndex(
      (item) => String(item.id) === params.itemId && String(item.collectionId) === params.collectionId,
    );

    const row = mockStore.items[index];

    if (!row) return notFound('Collection item', String(params.itemId));

    const lastCopy = lastCopyOfItemRefusal(row);

    if (lastCopy) return lastCopy;

    mockStore.items.splice(index, 1);

    return noContent();
  }),
];
