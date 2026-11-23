import { http, HttpResponse } from 'msw/http';
import { delay } from 'msw/utils/delay';
import { SectionUtil } from '@app-types/utility';
import { MOCK_DELAY } from '@mocks/handlers';
import { entryNotFound, toLegoSetDetail } from '@mocks/mockResponses';
import { findLegoSet } from './legoSetMockUtils';

export default (baseUrl: string) => [
  http.get(`${baseUrl}/lego/:setId`, async ({ params }) => {
    await delay(MOCK_DELAY);

    const row = findLegoSet(params.setId);

    return row ? HttpResponse.json(toLegoSetDetail(row)) : entryNotFound(SectionUtil.LEGO, String(params.setId));
  }),
];
