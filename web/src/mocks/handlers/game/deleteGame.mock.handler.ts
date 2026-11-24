import { http } from 'msw/http';
import { delay } from 'msw/utils/delay';
import { SectionUtil } from '@app-types/utility';
import { MOCK_DELAY } from '@mocks/handlers';
import { deleteEntry } from '@mocks/mockEntries';
import { entryNotFound } from '@mocks/mockResponses';
import { mockStore } from '@mocks/mockStore';
import { findGame } from './gameMockUtils';

// A game in a collection needs force=true, which removes it from them first.
export default (baseUrl: string) => [
  http.delete(`${baseUrl}/games/:gameId`, async ({ params, request }) => {
    await delay(MOCK_DELAY);

    const row = findGame(params.gameId);

    if (!row) return entryNotFound(SectionUtil.GAMES, String(params.gameId));

    return deleteEntry(request, row, () => {
      mockStore.games = mockStore.games.filter((game) => game.id !== row.id);
    });
  }),
];
