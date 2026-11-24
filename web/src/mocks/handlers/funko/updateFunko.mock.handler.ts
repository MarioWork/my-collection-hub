import { http, HttpResponse } from 'msw/http';
import { delay } from 'msw/utils/delay';
import { MOCK_DELAY } from '@mocks/handlers';
import { badRequest, conflict, toFunkoModel, VALIDATION_MESSAGE } from '@mocks/mockResponses';
import { nowIso } from '@mocks/mockStoreUtils';
import type { UpdateFunko } from '@services/funkoService/funkoService.type';
import {
  DUPLICATE_FUNKO_MESSAGE,
  findDuplicate,
  findFunko,
  missingSeriesRefusal,
  funkoReferenceRefusal,
} from './funkoMockUtils';

export default (baseUrl: string) => [
  http.patch(`${baseUrl}/funkos/:funkoId`, async ({ params, request }) => {
    await delay(MOCK_DELAY);

    const target = findFunko(String(params.funkoId));

    if ('refusal' in target) return target.refusal;

    const row = target.funko;
    const body = (await request.json()) as UpdateFunko;

    // Copies change through collection items, never a funko patch (strict body, like the API).
    if ('collectionIds' in body) return badRequest(VALIDATION_MESSAGE);
    const missingSeries = 'seriesId' in body ? missingSeriesRefusal(body.seriesId) : undefined;

    if (missingSeries) return missingSeries;

    const next = { ...row, ...body };
    const refusal = funkoReferenceRefusal(next);

    if (refusal) return refusal;

    const duplicate = findDuplicate(next, row.id);

    if (duplicate) return conflict(DUPLICATE_FUNKO_MESSAGE, duplicate.id);

    Object.assign(row, next, { updatedAt: nowIso() });

    return HttpResponse.json(toFunkoModel(row));
  }),
];
