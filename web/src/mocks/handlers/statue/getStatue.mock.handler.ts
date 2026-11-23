import { http, HttpResponse } from 'msw/http';
import { delay } from 'msw/utils/delay';
import { SectionUtil } from '@app-types/utility';
import { MOCK_DELAY } from '@mocks/handlers';
import { entryNotFound, toStatueDetail } from '@mocks/mockResponses';
import { findStatue } from './statueMockUtils';

export default (baseUrl: string) => [
  http.get(`${baseUrl}/statues/:statueId`, async ({ params }) => {
    await delay(MOCK_DELAY);

    const row = findStatue(params.statueId);

    return row ? HttpResponse.json(toStatueDetail(row)) : entryNotFound(SectionUtil.STATUES, String(params.statueId));
  }),
];
