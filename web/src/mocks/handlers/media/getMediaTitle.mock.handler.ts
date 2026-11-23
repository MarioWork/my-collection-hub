import { http, HttpResponse } from 'msw/http';
import { delay } from 'msw/utils/delay';
import { SectionUtil } from '@app-types/utility';
import { MOCK_DELAY } from '@mocks/handlers';
import { entryNotFound, toMediaTitleDetail } from '@mocks/mockResponses';
import { findMediaTitle } from './mediaMockUtils';

export default (baseUrl: string) => [
  http.get(`${baseUrl}/media/:titleId`, async ({ params }) => {
    await delay(MOCK_DELAY);

    const row = findMediaTitle(params.titleId);

    return row ? HttpResponse.json(toMediaTitleDetail(row)) : entryNotFound(SectionUtil.MEDIA, String(params.titleId));
  }),
];
