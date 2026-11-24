import { http, HttpResponse } from 'msw/http';
import { SectionUtil, SortingDirectionUtil } from '@app-types/utility';
import { server, TEST_BASE_API_URL } from '@mocks/server';
import { defaultCollectionIdOf } from '@test-utils/mockRows';
import gameService, { GameApiSearchFields, GameApiSortingFields } from './gameService';

const UNKNOWN_ID = 999;

const EMPTY_GAME = { categoryId: null, platformId: null, format: null, year: null };

describe('getGames', () => {
  it('sends the page, the sort and the filters under their wire names', async () => {
    let receivedQuery = new URLSearchParams();
    server.use(
      http.get(`${TEST_BASE_API_URL}/games`, ({ request }) => {
        receivedQuery = new URL(request.url).searchParams;

        return HttpResponse.json({ data: [], currentPage: 2, totalResultNumber: 0 });
      }),
    );

    await gameService.getGames({
      pagination: { page: '2', size: '24' },
      sortingField: GameApiSortingFields.YEAR,
      direction: SortingDirectionUtil.DESC,
      [GameApiSearchFields.QUERY]: 'zelda',
      [GameApiSearchFields.PLATFORM_ID]: '1',
      [GameApiSearchFields.FORMAT]: 'DISC,CARTRIDGE',
    });

    expect(Object.fromEntries(receivedQuery)).toEqual({
      page: '2',
      size: '24',
      sorting_fields: 'YEAR',
      direction: 'DESC',
      q: 'zelda',
      platformId: '1',
      format: 'DISC,CARTRIDGE',
    });
  });
});

describe('addGame', () => {
  it('creates a game from only its name', async () => {
    const result = await gameService.addGame({
      name: 'Hades',
      ...EMPTY_GAME,
      collectionIds: [defaultCollectionIdOf(SectionUtil.GAMES)],
    });

    expect(result.success).toBe(true);
    expect(result.data).toMatchObject({ name: 'Hades', platform: null, format: null, year: null });
  });

  it('returns the 400 envelope for a platform of no Games list', async () => {
    const result = await gameService.addGame({
      name: 'Zelda',
      ...EMPTY_GAME,
      platformId: UNKNOWN_ID,
      collectionIds: [defaultCollectionIdOf(SectionUtil.GAMES)],
    });

    expect(result).toMatchObject({ success: false, error: { statusCode: 400 } });
  });
});

describe('deleteGame', () => {
  it('sends force=true when asked and answers 404 for an unknown game', async () => {
    let receivedForce: string | null = null;
    server.events.on('request:start', ({ request }) => {
      receivedForce = new URL(request.url).searchParams.get('force');
    });

    const result = await gameService.deleteGame(UNKNOWN_ID, { force: true });

    server.events.removeAllListeners();
    expect(receivedForce).toBe('true');
    expect(result).toMatchObject({ success: false, error: { statusCode: 404 } });
  });
});
