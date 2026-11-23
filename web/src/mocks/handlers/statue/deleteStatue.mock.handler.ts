import { http } from 'msw/http';
import { delay } from 'msw/utils/delay';
import { MOCK_DELAY } from '@mocks/handlers';
import { isTrueParam } from '@mocks/mockListUtils';
import { forgetEntryRows, inCollectionsMessage } from '@mocks/mockEntries';
import { inCollections, noContent, notFound } from '@mocks/mockResponses';
import { mockStore } from '@mocks/mockStore';
import { findStatue } from './statueMockUtils';

const FORCE_PARAM = 'force';
const STATUE_NOUN = 'statue';

// A statue in a collection needs force=true, which removes it from them first.
export default (baseUrl: string) => [
  http.delete(`${baseUrl}/statues/:statueId`, async ({ params, request }) => {
    await delay(MOCK_DELAY);

    const row = findStatue(params.statueId);

    if (!row) return notFound('Statue', String(params.statueId));

    const isForced = isTrueParam(new URL(request.url).searchParams.get(FORCE_PARAM));
    const isInCollections = mockStore.items.some((item) => item.entryId === row.id);

    if (isInCollections && !isForced) return inCollections(inCollectionsMessage(row.id, STATUE_NOUN));

    forgetEntryRows(row.id);
    mockStore.statues = mockStore.statues.filter((statue) => statue.id !== row.id);

    return noContent();
  }),
];
