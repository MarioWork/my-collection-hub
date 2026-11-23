import { http } from 'msw/http';
import { delay } from 'msw/utils/delay';
import { MOCK_DELAY } from '@mocks/handlers';
import { isTrueParam } from '@mocks/mockListUtils';
import { inCollections, noContent } from '@mocks/mockResponses';
import { forgetEntryRows, inCollectionsMessage } from '@mocks/mockEntries';
import { mockStore } from '@mocks/mockStore';
import type { MockFunkoRow } from '@mocks/mockStore.type';
import { FORCE_PARAM } from '@services/funkoService/funkoService';
import { findFunko } from './funkoMockUtils';

const FUNKO_NOUN = 'funko';

function deleteRows(row: MockFunkoRow): void {
  forgetEntryRows(row.id);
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
    const isInCollections = mockStore.items.some((item) => item.entryId === row.id);

    if (isInCollections && !isForced) return inCollections(inCollectionsMessage(row.id, FUNKO_NOUN));

    deleteRows(row);

    return noContent();
  }),
];
