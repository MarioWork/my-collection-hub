import { http, HttpResponse } from 'msw/http';
import { delay } from 'msw/utils/delay';
import { SectionUtil } from '@app-types/utility';
import { MOCK_DELAY } from '@mocks/handlers';
import { createOnlyFieldsRefusal } from '@mocks/mockCopies';
import { updatedEntryName } from '@mocks/mockEntryBodies';
import { badRequest, entryNotFound, toStatueModel, VALIDATION_MESSAGE } from '@mocks/mockResponses';
import { nowIso } from '@mocks/mockStoreUtils';
import type { UpdateStatue } from '@services/statueService/statueService.type';
import { findStatue, statueRefusal } from './statueMockUtils';

// A partial update; null clears an optional field. A name sent is trimmed, and refused blank or too long.
export default (baseUrl: string) => [
  http.patch(`${baseUrl}/statues/:statueId`, async ({ params, request }) => {
    await delay(MOCK_DELAY);

    const row = findStatue(params.statueId);

    if (!row) return entryNotFound(SectionUtil.STATUES, String(params.statueId));

    const body = (await request.json()) as UpdateStatue;
    const createOnly = createOnlyFieldsRefusal(body);

    if (createOnly) return createOnly;

    const name = updatedEntryName(body.name, row.name);

    if (name === undefined) return badRequest(VALIDATION_MESSAGE);

    const refusal = statueRefusal(body);

    if (refusal) return refusal;

    Object.assign(row, body, { name, updatedAt: nowIso() });

    return HttpResponse.json(toStatueModel(row));
  }),
];
