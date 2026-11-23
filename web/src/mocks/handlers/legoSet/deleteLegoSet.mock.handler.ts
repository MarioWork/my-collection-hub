import { http } from 'msw/http';
import { delay } from 'msw/utils/delay';
import { MOCK_DELAY } from '@mocks/handlers';
import { isTrueParam } from '@mocks/mockListUtils';
import { forgetEntryRows, inCollectionsMessage } from '@mocks/mockEntries';
import { inCollections, noContent, notFound } from '@mocks/mockResponses';
import { mockStore } from '@mocks/mockStore';
import { findLegoSet, LEGO_SET_ENTITY, LEGO_SET_NOUN } from './legoSetMockUtils';

const FORCE_PARAM = 'force';

// A set in a collection needs force=true, which removes it from them first.
export default (baseUrl: string) => [
  http.delete(`${baseUrl}/lego/:setId`, async ({ params, request }) => {
    await delay(MOCK_DELAY);

    const row = findLegoSet(params.setId);

    if (!row) return notFound(LEGO_SET_ENTITY, String(params.setId));

    const isForced = isTrueParam(new URL(request.url).searchParams.get(FORCE_PARAM));
    const isInCollections = mockStore.items.some((item) => item.entryId === row.id);

    if (isInCollections && !isForced) return inCollections(inCollectionsMessage(row.id, LEGO_SET_NOUN));

    forgetEntryRows(row.id);
    mockStore.legoSets = mockStore.legoSets.filter((legoSet) => legoSet.id !== row.id);

    return noContent();
  }),
];
