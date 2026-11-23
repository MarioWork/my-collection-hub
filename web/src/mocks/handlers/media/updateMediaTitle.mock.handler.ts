import { http, HttpResponse } from 'msw/http';
import { delay } from 'msw/utils/delay';
import { MOCK_DELAY } from '@mocks/handlers';
import { notFound, toMediaTitleModel } from '@mocks/mockResponses';
import { nowIso } from '@mocks/mockStoreUtils';
import type { UpdateMediaTitle } from '@services/mediaService/mediaService.type';
import { findMediaTitle, mediaTitleRefusal } from './mediaMockUtils';

// A partial update; null clears an optional field.
export default (baseUrl: string) => [
  http.patch(`${baseUrl}/media/:titleId`, async ({ params, request }) => {
    await delay(MOCK_DELAY);

    const row = findMediaTitle(params.titleId);

    if (!row) return notFound('Title', String(params.titleId));

    const body = (await request.json()) as UpdateMediaTitle;
    const refusal = mediaTitleRefusal(body);

    if (refusal) return refusal;

    Object.assign(row, body, { updatedAt: nowIso() });

    return HttpResponse.json(toMediaTitleModel(row));
  }),
];
