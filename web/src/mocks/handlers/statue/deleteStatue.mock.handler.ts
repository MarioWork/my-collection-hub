import { http } from 'msw/http';
import { delay } from 'msw/utils/delay';
import { SectionUtil } from '@app-types/utility';
import { MOCK_DELAY } from '@mocks/handlers';
import { deleteEntry } from '@mocks/mockEntries';
import { entryNotFound } from '@mocks/mockResponses';
import { mockStore } from '@mocks/mockStore';
import { findStatue } from './statueMockUtils';

// A statue in a collection needs force=true, which removes it from them first.
export default (baseUrl: string) => [
  http.delete(`${baseUrl}/statues/:statueId`, async ({ params, request }) => {
    await delay(MOCK_DELAY);

    const row = findStatue(params.statueId);

    if (!row) return entryNotFound(SectionUtil.STATUES, String(params.statueId));

    return deleteEntry(request, row, () => {
      mockStore.statues = mockStore.statues.filter((statue) => statue.id !== row.id);
    });
  }),
];
