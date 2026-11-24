import { GameFormatUtil, SectionUtil } from '@app-types/utility';
import {
  hasOnlyFields,
  isAllowedValue,
  isWholeNumberIn,
  referenceRefusal,
  type MockReferenceChecks,
} from '@mocks/mockEntryBodies';
import { badRequest, VALIDATION_MESSAGE } from '@mocks/mockResponses';
import { mockStore } from '@mocks/mockStore';
import type { UpdateGame } from '@services/gameService/gameService.type';
import { GAME_YEAR_MAX, GAME_YEAR_MIN } from '@utils/gameUtils';

const GAME_REFERENCE_CHECKS: MockReferenceChecks<UpdateGame> = {
  categoryId: { label: 'Category', rows: () => mockStore.categories },
  platformId: { label: 'Platform', rows: () => mockStore.platforms },
};

// The fields a game body may send (api/src/modules/games/games.schema.ts).
const GAME_FIELDS = ['name', 'categoryId', 'platformId', 'format', 'year'] as const;

const GAME_FORMATS = Object.values(GameFormatUtil);

// The API's 400s for a game body: a field it does not know, a format or year it refuses (validation), or a genre
// (category) or platform that is not one of the Games section's.
export function gameRefusal(body: UpdateGame): Response | undefined {
  const isValid =
    hasOnlyFields(body, GAME_FIELDS) &&
    isAllowedValue(body.format, GAME_FORMATS) &&
    isWholeNumberIn(body.year, GAME_YEAR_MIN, GAME_YEAR_MAX);

  if (!isValid) return badRequest(VALIDATION_MESSAGE);

  return referenceRefusal(SectionUtil.GAMES, body, GAME_REFERENCE_CHECKS);
}

export function findGame(gameId: string | readonly string[] | undefined) {
  return mockStore.games.find((game) => String(game.id) === String(gameId));
}
