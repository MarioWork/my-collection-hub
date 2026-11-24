import { http } from 'msw/http';
import { delay } from 'msw/utils/delay';
import { MOCK_DELAY } from '@mocks/handlers';
import { readSection } from '@mocks/mockSections';
import {
  badRequest,
  conflict,
  created,
  DUPLICATE_CONFLICT_MESSAGE,
  toManagedListValueModel,
  VALIDATION_MESSAGE,
} from '@mocks/mockResponses';
import type { MockManagedValueRow } from '@mocks/mockStore.type';
import { nextId, nowIso } from '@mocks/mockStoreUtils';
import type { CreateManagedValue } from '@services/managedValueService/managedValueService.type';
import { isNameTaken, MANAGED_LIST_KEYS, MOCK_MANAGED_LISTS, validManagedValueName } from './managedValueMockUtils';

// POST /makers (and /scales, /platforms, /authors): the section is required and the name trimmed, 1 to 100
// characters (400 otherwise); a name already in the section answers 409, like the API's unique index.
export default (baseUrl: string) =>
  MANAGED_LIST_KEYS.map((key) => {
    const list = MOCK_MANAGED_LISTS[key];

    return http.post(`${baseUrl}/${list.path}`, async ({ request }) => {
      await delay(MOCK_DELAY);

      const body = (await request.json()) as Partial<CreateManagedValue>;
      const name = validManagedValueName(body.name);
      const section = readSection(body.section);

      if (section instanceof Response) return section;
      if (name === undefined) return badRequest(VALIDATION_MESSAGE);
      if (isNameTaken(list, section, name)) return conflict(DUPLICATE_CONFLICT_MESSAGE);

      const rows = list.rows();
      const row: MockManagedValueRow = {
        id: nextId(rows),
        section,
        name,
        createdAt: nowIso(),
        updatedAt: nowIso(),
      };

      list.setRows([...rows, row]);

      return created(toManagedListValueModel(row, list.usedIds()));
    });
  });
