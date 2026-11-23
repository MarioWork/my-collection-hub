import { http } from 'msw/http';
import { delay } from 'msw/utils/delay';
import { MOCK_DELAY } from '@mocks/handlers';
import { conflict, created, DUPLICATE_CONFLICT_MESSAGE, toManagedListValueModel } from '@mocks/mockResponses';
import type { MockManagedValueRow } from '@mocks/mockStore.type';
import { nextId, nowIso, sectionOrFunko } from '@mocks/mockStoreUtils';
import type { CreateManagedValue } from '@services/managedValueService/managedValueService.type';
import { MANAGED_LIST_KEYS, MOCK_MANAGED_LISTS } from './managedValueMockUtils';

// POST /makers (and /scales, /platforms): a name already in the section answers 409, like the API's unique index.
export default (baseUrl: string) =>
  MANAGED_LIST_KEYS.map((key) => {
    const list = MOCK_MANAGED_LISTS[key];

    return http.post(`${baseUrl}/${list.path}`, async ({ request }) => {
      await delay(MOCK_DELAY);

      const body = (await request.json()) as CreateManagedValue;
      const section = sectionOrFunko(body.section);
      const rows = list.rows();
      const isTaken = rows.some((row) => row.section === section && row.name === body.name);

      if (isTaken) return conflict(DUPLICATE_CONFLICT_MESSAGE);

      const row: MockManagedValueRow = {
        id: nextId(rows),
        section,
        name: body.name,
        createdAt: nowIso(),
        updatedAt: nowIso(),
      };

      list.setRows([...rows, row]);

      return created(toManagedListValueModel(row, list.usedIds()));
    });
  });
