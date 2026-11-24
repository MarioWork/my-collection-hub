import { http, HttpResponse } from 'msw/http';
import { delay } from 'msw/utils/delay';
import { ApiUrlParamsUtil } from '@app-types/utility';
import { MOCK_DELAY } from '@mocks/handlers';
import { orderBySharedSort } from '@mocks/mockEntryFilters';
import { orderWithEmptyLast, pageMockList, paginateMockList } from '@mocks/mockListUtils';
import { toGameModel } from '@mocks/mockResponses';
import { GameApiSearchFields, GameApiSortingFields } from '@services/gameService/gameService';
import { filterGames } from './gameSearchUtils';

export default (baseUrl: string) => [
  http.get(`${baseUrl}/games`, async ({ request }) => {
    await delay(MOCK_DELAY);

    const params = new URL(request.url).searchParams;
    const games = filterGames(params).map(toGameModel);
    const isYearSort = params.get(ApiUrlParamsUtil.sorting_fields) === GameApiSortingFields.YEAR;
    const sharedOrder = orderBySharedSort(games, params, params.get(GameApiSearchFields.QUERY) ?? '');

    if (sharedOrder) return HttpResponse.json(pageMockList(params, sharedOrder));

    // Games with no year go last in both directions, as the API orders them.
    if (isYearSort)
      return HttpResponse.json(
        pageMockList(
          params,
          orderWithEmptyLast(games, (game) => game.year, params),
        ),
      );

    return HttpResponse.json(
      paginateMockList(request, games, {
        sorts: {
          [GameApiSortingFields.NAME]: (game) => game.name,
          [GameApiSortingFields.CREATION_DATE]: (game) => game.createdAt,
        },
      }),
    );
  }),
];
