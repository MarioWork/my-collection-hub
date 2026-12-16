import { http, HttpResponse } from 'msw/http';
import { delay } from 'msw/utils/delay';
import { MOCK_DELAY } from '@mocks/handlers';
import { createOnlyFieldsRefusal } from '@mocks/mockCopies';
import { conflict, toFunkoModel } from '@mocks/mockResponses';
import type { MockFunkoRow } from '@mocks/mockStore.type';
import { nowIso } from '@mocks/mockStoreUtils';
import type { UpdateFunko } from '@services/funkoService/funkoService.type';
import {
  DUPLICATE_FUNKO_MESSAGE,
  findDuplicate,
  findFunko,
  missingSeriesRefusal,
  funkoReferenceRefusal,
} from './funkoMockUtils';

// Sent empty, the barcode is cleared, as the API does; left out, it stays.
function barcodeChange(barcode: string | undefined): Partial<MockFunkoRow> {
  if (barcode === undefined) return {};

  return { barcode: barcode || null };
}

export default (baseUrl: string) => [
  http.patch(`${baseUrl}/funkos/:funkoId`, async ({ params, request }) => {
    await delay(MOCK_DELAY);

    const target = findFunko(String(params.funkoId));

    if ('refusal' in target) return target.refusal;

    const row = target.funko;
    const body = (await request.json()) as UpdateFunko;
    const createOnly = createOnlyFieldsRefusal(body);

    if (createOnly) return createOnly;

    const missingSeries = 'seriesId' in body ? missingSeriesRefusal(body.seriesId) : undefined;

    if (missingSeries) return missingSeries;

    const { barcode, ...fields } = body;
    const next = { ...row, ...fields, ...barcodeChange(barcode) };
    const refusal = funkoReferenceRefusal(next);

    if (refusal) return refusal;

    const duplicate = findDuplicate(next, row.id);

    if (duplicate) return conflict(DUPLICATE_FUNKO_MESSAGE, duplicate.id);

    Object.assign(row, next, { updatedAt: nowIso() });

    return HttpResponse.json(toFunkoModel(row));
  }),
];
