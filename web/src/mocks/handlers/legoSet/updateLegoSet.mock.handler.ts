import { http, HttpResponse } from 'msw/http';
import { delay } from 'msw/utils/delay';
import { SectionUtil } from '@app-types/utility';
import { MOCK_DELAY } from '@mocks/handlers';
import { createOnlyFieldsRefusal } from '@mocks/mockCopies';
import { updatedEntryName } from '@mocks/mockEntryBodies';
import { badRequest, entryNotFound, toLegoSetModel, VALIDATION_MESSAGE } from '@mocks/mockResponses';
import { nowIso } from '@mocks/mockStoreUtils';
import type { UpdateLegoSet } from '@services/legoSetService/legoSetService.type';
import { findLegoSet, legoSetRefusal, setNumberRefusal, withTrimmedSetNumber } from './legoSetMockUtils';

// A partial update; null clears an optional field. A name sent is trimmed, and refused blank or too long. Another
// set's set number is a 409.
export default (baseUrl: string) => [
  http.patch(`${baseUrl}/lego/:setId`, async ({ params, request }) => {
    await delay(MOCK_DELAY);

    const row = findLegoSet(params.setId);

    if (!row) return entryNotFound(SectionUtil.LEGO, String(params.setId));

    const sent = (await request.json()) as UpdateLegoSet;
    const createOnly = createOnlyFieldsRefusal(sent);

    if (createOnly) return createOnly;

    const name = updatedEntryName(sent.name, row.name);

    if (name === undefined) return badRequest(VALIDATION_MESSAGE);

    const invalid = legoSetRefusal(sent);

    if (invalid) return invalid;

    const body = withTrimmedSetNumber(sent);
    const taken = setNumberRefusal(body.setNumber, row.id);

    if (taken) return taken;

    Object.assign(row, body, { name, updatedAt: nowIso() });

    return HttpResponse.json(toLegoSetModel(row));
  }),
];
