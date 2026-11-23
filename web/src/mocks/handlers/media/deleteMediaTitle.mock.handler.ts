import { http } from 'msw/http';
import { delay } from 'msw/utils/delay';
import { SectionUtil } from '@app-types/utility';
import { MOCK_DELAY } from '@mocks/handlers';
import { deleteEntry } from '@mocks/mockEntries';
import { entryNotFound } from '@mocks/mockResponses';
import { mockStore } from '@mocks/mockStore';
import { findMediaTitle } from './mediaMockUtils';

// A title in a collection needs force=true, which removes it from them first.
export default (baseUrl: string) => [
  http.delete(`${baseUrl}/media/:titleId`, async ({ params, request }) => {
    await delay(MOCK_DELAY);

    const row = findMediaTitle(params.titleId);

    if (!row) return entryNotFound(SectionUtil.MEDIA, String(params.titleId));

    return deleteEntry(request, row, () => {
      mockStore.mediaTitles = mockStore.mediaTitles.filter((title) => title.id !== row.id);
    });
  }),
];
