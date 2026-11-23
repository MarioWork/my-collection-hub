import { http } from 'msw/http';
import { delay } from 'msw/utils/delay';
import { MOCK_DELAY } from '@mocks/handlers';
import { isTrueParam } from '@mocks/mockListUtils';
import { forgetEntryRows, inCollectionsMessage } from '@mocks/mockEntries';
import { inCollections, noContent, notFound } from '@mocks/mockResponses';
import { mockStore } from '@mocks/mockStore';
import { findMediaTitle } from './mediaMockUtils';

const FORCE_PARAM = 'force';
const TITLE_NOUN = 'title';

// A title in a collection needs force=true, which removes it from them first.
export default (baseUrl: string) => [
  http.delete(`${baseUrl}/media/:titleId`, async ({ params, request }) => {
    await delay(MOCK_DELAY);

    const row = findMediaTitle(params.titleId);

    if (!row) return notFound('Title', String(params.titleId));

    const isForced = isTrueParam(new URL(request.url).searchParams.get(FORCE_PARAM));
    const isInCollections = mockStore.items.some((item) => item.entryId === row.id);

    if (isInCollections && !isForced) return inCollections(inCollectionsMessage(row.id, TITLE_NOUN));

    forgetEntryRows(row.id);
    mockStore.mediaTitles = mockStore.mediaTitles.filter((title) => title.id !== row.id);

    return noContent();
  }),
];
