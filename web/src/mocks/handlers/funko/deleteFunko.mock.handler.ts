import { http } from 'msw/http';
import { delay } from 'msw/utils/delay';
import { MOCK_DELAY } from '@mocks/handlers';
import { deleteEntry } from '@mocks/mockEntries';
import { mockStore } from '@mocks/mockStore';
import { findFunko } from './funkoMockUtils';

// A funko in a collection needs force=true, which removes it from them first.
export default (baseUrl: string) => [
  http.delete(`${baseUrl}/funkos/:funkoId`, async ({ params, request }) => {
    await delay(MOCK_DELAY);

    const target = findFunko(String(params.funkoId));

    if ('refusal' in target) return target.refusal;

    const row = target.funko;

    return deleteEntry(request, row, () => {
      mockStore.funkos.splice(mockStore.funkos.indexOf(row), 1);
    });
  }),
];
