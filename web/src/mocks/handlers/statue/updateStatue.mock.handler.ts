import { http, HttpResponse } from 'msw/http';
import { delay } from 'msw/utils/delay';
import { MOCK_DELAY } from '@mocks/handlers';
import { notFound, toStatueModel } from '@mocks/mockResponses';
import { nowIso } from '@mocks/mockStoreUtils';
import type { UpdateStatue } from '@services/statueService/statueService.type';
import { findStatue, statueReferenceRefusal } from './statueMockUtils';

// A partial update; null clears an optional field.
export default (baseUrl: string) => [
  http.patch(`${baseUrl}/statues/:statueId`, async ({ params, request }) => {
    await delay(MOCK_DELAY);

    const row = findStatue(params.statueId);

    if (!row) return notFound('Statue', String(params.statueId));

    const body = (await request.json()) as UpdateStatue;
    const refusal = statueReferenceRefusal(body);

    if (refusal) return refusal;

    Object.assign(row, body, { updatedAt: nowIso() });

    return HttpResponse.json(toStatueModel(row));
  }),
];
