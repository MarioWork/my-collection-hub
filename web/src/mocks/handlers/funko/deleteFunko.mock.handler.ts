import { http } from 'msw/http';
import { delay } from 'msw/utils/delay';
import { MOCK_DELAY } from '@mocks/handlers';
import { isTrueParam } from '@mocks/mockListUtils';
import { inCollections, noContent } from '@mocks/mockResponses';
import { mockStore } from '@mocks/mockStore';
import type { MockFunkoRow } from '@mocks/mockStore.type';
import { FORCE_PARAM } from '@services/funkoService/funkoService';
import { findFunko } from './funkoMockUtils';

// The collections it is in, by name, as the API words its 409.
function inCollectionsMessage(funkoId: number): string {
  const collectionIds = new Set(
    mockStore.items.filter((item) => item.funkoId === funkoId).map((item) => item.collectionId),
  );
  const places = mockStore.collections
    .filter((collection) => collectionIds.has(collection.id))
    .map((collection) => `"${collection.name}"`);

  return `The funko is in ${places.join(', ')}. Send force=true to remove it from them and delete it`;
}

function deleteRows(row: MockFunkoRow): void {
  mockStore.items = mockStore.items.filter((item) => item.funkoId !== row.id);
  mockStore.images = mockStore.images.filter((image) => image.funkoId !== row.id);
  mockStore.funkos.splice(mockStore.funkos.indexOf(row), 1);
}

// A funko in a collection needs force=true, which removes it from them first.
export default (baseUrl: string) => [
  http.delete(`${baseUrl}/funkos/:funkoId`, async ({ params, request }) => {
    await delay(MOCK_DELAY);

    const target = findFunko(String(params.funkoId));

    if ('refusal' in target) return target.refusal;

    const row = target.funko;
    const isForced = isTrueParam(new URL(request.url).searchParams.get(FORCE_PARAM));
    const isInCollections = mockStore.items.some((item) => item.funkoId === row.id);

    if (isInCollections && !isForced) return inCollections(inCollectionsMessage(row.id));

    deleteRows(row);

    return noContent();
  }),
];
