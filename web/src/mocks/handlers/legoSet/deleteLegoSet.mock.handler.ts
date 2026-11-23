import { http } from 'msw/http';
import { delay } from 'msw/utils/delay';
import { SectionUtil } from '@app-types/utility';
import { MOCK_DELAY } from '@mocks/handlers';
import { deleteEntry } from '@mocks/mockEntries';
import { entryNotFound } from '@mocks/mockResponses';
import { mockStore } from '@mocks/mockStore';
import { findLegoSet } from './legoSetMockUtils';

// A set in a collection needs force=true, which removes it from them first.
export default (baseUrl: string) => [
  http.delete(`${baseUrl}/lego/:setId`, async ({ params, request }) => {
    await delay(MOCK_DELAY);

    const row = findLegoSet(params.setId);

    if (!row) return entryNotFound(SectionUtil.LEGO, String(params.setId));

    return deleteEntry(request, row, () => {
      mockStore.legoSets = mockStore.legoSets.filter((legoSet) => legoSet.id !== row.id);
    });
  }),
];
