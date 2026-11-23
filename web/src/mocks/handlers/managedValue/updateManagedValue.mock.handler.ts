import { http, HttpResponse } from 'msw/http';
import { delay } from 'msw/utils/delay';
import { MOCK_DELAY } from '@mocks/handlers';
import { conflict, DUPLICATE_CONFLICT_MESSAGE, notFound, toManagedListValueModel } from '@mocks/mockResponses';
import { nowIso } from '@mocks/mockStoreUtils';
import type { UpdateManagedValue } from '@services/managedValueService/managedValueService.type';
import { MANAGED_LIST_KEYS, MOCK_MANAGED_LISTS } from './managedValueMockUtils';

// PATCH /makers/:valueId (and /scales, /platforms): a rename; a name taken in the section answers 409.
export default (baseUrl: string) =>
  MANAGED_LIST_KEYS.map((key) => {
    const list = MOCK_MANAGED_LISTS[key];

    return http.patch(`${baseUrl}/${list.path}/:valueId`, async ({ params, request }) => {
      await delay(MOCK_DELAY);

      const row = list.rows().find((value) => String(value.id) === params.valueId);

      if (!row) return notFound(list.entity, String(params.valueId));

      const body = (await request.json()) as UpdateManagedValue;
      const isTaken = list
        .rows()
        .some((value) => value.id !== row.id && value.section === row.section && value.name === body.name);

      if (isTaken) return conflict(DUPLICATE_CONFLICT_MESSAGE);

      Object.assign(row, body, { updatedAt: nowIso() });

      return HttpResponse.json(toManagedListValueModel(row, list.usedIds()));
    });
  });
