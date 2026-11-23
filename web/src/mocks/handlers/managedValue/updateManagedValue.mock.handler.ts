import { http, HttpResponse } from 'msw/http';
import { delay } from 'msw/utils/delay';
import { MOCK_DELAY } from '@mocks/handlers';
import {
  badRequest,
  conflict,
  DUPLICATE_CONFLICT_MESSAGE,
  notFound,
  toManagedListValueModel,
  VALIDATION_MESSAGE,
} from '@mocks/mockResponses';
import { nowIso } from '@mocks/mockStoreUtils';
import { isNameTaken, MANAGED_LIST_KEYS, MOCK_MANAGED_LISTS, validManagedValueName } from './managedValueMockUtils';

// The one field a rename may send: the API's schema is strict, so anything else (a section) is a 400.
const RENAME_FIELD = 'name';

function isRenameOnly(body: object): boolean {
  return Object.keys(body).every((field) => field === RENAME_FIELD);
}

// PATCH /makers/:valueId (and /scales, /platforms, /authors): a rename, trimmed and 1 to 100 characters; a name taken
// in the section answers 409.
export default (baseUrl: string) =>
  MANAGED_LIST_KEYS.map((key) => {
    const list = MOCK_MANAGED_LISTS[key];

    return http.patch(`${baseUrl}/${list.path}/:valueId`, async ({ params, request }) => {
      await delay(MOCK_DELAY);

      const row = list.rows().find((value) => String(value.id) === params.valueId);

      if (!row) return notFound(list.entity, String(params.valueId));

      const body = (await request.json()) as Record<string, unknown>;
      const name = body.name === undefined ? row.name : validManagedValueName(body.name);

      if (name === undefined || !isRenameOnly(body)) return badRequest(VALIDATION_MESSAGE);
      if (isNameTaken(list, row.section, name, row.id)) return conflict(DUPLICATE_CONFLICT_MESSAGE);

      Object.assign(row, { name, updatedAt: nowIso() });

      return HttpResponse.json(toManagedListValueModel(row, list.usedIds()));
    });
  });
