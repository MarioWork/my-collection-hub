import { http, HttpResponse } from 'msw/http';
import { delay } from 'msw/utils/delay';
import { MOCK_DELAY } from '@mocks/handlers';
import { notFound, toLegoSetModel } from '@mocks/mockResponses';
import { nowIso } from '@mocks/mockStoreUtils';
import type { UpdateLegoSet } from '@services/legoSetService/legoSetService.type';
import { findLegoSet, LEGO_SET_ENTITY, legoSetReferenceRefusal, setNumberRefusal } from './legoSetMockUtils';

// A partial update; null clears an optional field. Another set's set number is a 409.
export default (baseUrl: string) => [
  http.patch(`${baseUrl}/lego/:setId`, async ({ params, request }) => {
    await delay(MOCK_DELAY);

    const row = findLegoSet(params.setId);

    if (!row) return notFound(LEGO_SET_ENTITY, String(params.setId));

    const body = (await request.json()) as UpdateLegoSet;
    const changes = { ...body };

    // Trimmed, and empty as null, like the API's schema.
    if (typeof changes.setNumber === 'string') changes.setNumber = changes.setNumber.trim() || null;

    const refusal = legoSetReferenceRefusal(changes) ?? setNumberRefusal(changes.setNumber, row.id);

    if (refusal) return refusal;

    Object.assign(row, changes, { updatedAt: nowIso() });

    return HttpResponse.json(toLegoSetModel(row));
  }),
];
