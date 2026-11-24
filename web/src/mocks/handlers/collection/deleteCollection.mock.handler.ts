import { http } from 'msw/http';
import { delay } from 'msw/utils/delay';
import { ApiUrlParamsUtil } from '@app-types/utility';
import { MOCK_DELAY } from '@mocks/handlers';
import { isBuiltInCollection } from '@utils/collectionUtils';
import { entriesOnlyIn, lastCopiesInCollectionRefusal, removeEntries } from '@mocks/mockCopies';
import { isTrueParam } from '@mocks/mockListUtils';
import { builtInCollection, conflict, noContent, notFound } from '@mocks/mockResponses';
import { mockStore } from '@mocks/mockStore';

export default (baseUrl: string) => [
  http.delete(`${baseUrl}/collections/:collectionId`, async ({ params, request }) => {
    await delay(MOCK_DELAY);

    const index = mockStore.collections.findIndex((collection) => String(collection.id) === params.collectionId);
    const row = mockStore.collections[index];

    if (!row) return notFound('Collection', String(params.collectionId));
    if (isBuiltInCollection(row)) return builtInCollection(row.name);
    if (row.isDefault) return conflict('The default collection cannot be deleted');

    const isForced = isTrueParam(new URL(request.url).searchParams.get(ApiUrlParamsUtil.force));
    const stranded = entriesOnlyIn(row);

    if (stranded.length > 0 && !isForced) return lastCopiesInCollectionRefusal(row, stranded);

    removeEntries(stranded);
    mockStore.collections.splice(index, 1);
    mockStore.items = mockStore.items.filter((item) => item.collectionId !== row.id);

    return noContent();
  }),
];
