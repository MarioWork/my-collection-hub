import { http, HttpResponse } from 'msw/http';
import { delay } from 'msw/utils/delay';
import { SectionUtil } from '@app-types/utility';
import { MOCK_DELAY } from '@mocks/handlers';
import { entryNotFound, toGameDetail } from '@mocks/mockResponses';
import { findGame } from './gameMockUtils';

export default (baseUrl: string) => [
  http.get(`${baseUrl}/games/:gameId`, async ({ params }) => {
    await delay(MOCK_DELAY);

    const row = findGame(params.gameId);

    return row ? HttpResponse.json(toGameDetail(row)) : entryNotFound(SectionUtil.GAMES, String(params.gameId));
  }),
];
