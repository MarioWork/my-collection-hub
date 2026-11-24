import { http, HttpResponse } from 'msw/http';
import { delay } from 'msw/utils/delay';
import { SectionUtil } from '@app-types/utility';
import { MOCK_DELAY } from '@mocks/handlers';
import { createOnlyFieldsRefusal } from '@mocks/mockCopies';
import { updatedEntryName } from '@mocks/mockEntryBodies';
import { badRequest, entryNotFound, toMediaTitleModel, VALIDATION_MESSAGE } from '@mocks/mockResponses';
import { nowIso } from '@mocks/mockStoreUtils';
import type { UpdateMediaTitle } from '@services/mediaService/mediaService.type';
import { findMediaTitle, mediaTitleRefusal } from './mediaMockUtils';

// A partial update; null clears an optional field. A name sent is trimmed, and refused blank or too long.
export default (baseUrl: string) => [
  http.patch(`${baseUrl}/media/:titleId`, async ({ params, request }) => {
    await delay(MOCK_DELAY);

    const row = findMediaTitle(params.titleId);

    if (!row) return entryNotFound(SectionUtil.MEDIA, String(params.titleId));

    const body = (await request.json()) as UpdateMediaTitle;
    const createOnly = createOnlyFieldsRefusal(body);

    if (createOnly) return createOnly;

    const name = updatedEntryName(body.name, row.name);

    if (name === undefined) return badRequest(VALIDATION_MESSAGE);

    const refusal = mediaTitleRefusal(body);

    if (refusal) return refusal;

    Object.assign(row, body, { name, updatedAt: nowIso() });

    return HttpResponse.json(toMediaTitleModel(row));
  }),
];
