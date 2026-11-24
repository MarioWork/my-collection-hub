// The game list's filters, as the API applies them before paging: its list and the global search use them.
import { filterEntries, isOneOf, nameOf, type MockEntryFilterFields } from '@mocks/mockEntryFilters';
import { idList, valueList } from '@mocks/mockListUtils';
import { mockStore } from '@mocks/mockStore';
import type { MockGameRow } from '@mocks/mockStore.type';
import { GameApiSearchFields } from '@services/gameService/gameService';

const SHARED_FILTER_FIELDS: MockEntryFilterFields = {
  query: GameApiSearchFields.QUERY,
  categoryId: GameApiSearchFields.CATEGORY_ID,
  collectionId: GameApiSearchFields.COLLECTION_ID,
  tagId: GameApiSearchFields.TAG_ID,
  hasTags: GameApiSearchFields.HAS_TAGS,
  hasImages: GameApiSearchFields.HAS_IMAGES,
};

// What a search word may hit in a game, besides the shared fields: its platform.
function gameNames(game: MockGameRow): string[] {
  return [nameOf(mockStore.platforms, game.platformId)];
}

// The filters the API applies before paging: the shared ones, then platform and format.
export function filterGames(params: URLSearchParams): MockGameRow[] {
  const formats = valueList(params.get(GameApiSearchFields.FORMAT));
  const platformIds = idList(params.get(GameApiSearchFields.PLATFORM_ID));

  return filterEntries(mockStore.games, params, SHARED_FILTER_FIELDS, gameNames)
    .filter((game) => isOneOf(game.format, formats))
    .filter((game) => isOneOf(game.platformId, platformIds));
}
