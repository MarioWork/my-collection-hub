import { mixed, number } from 'yup';
import type { GameApiModel } from '@app-types/models';
import { GAME_FORMAT_LABELS, GameFormatUtil, type CardDetailsUtil } from '@app-types/utility';
import { fixedSetOptions } from './fixedSetUtils';

// How many games a page of the list holds.
export const GAME_PAGE_SIZE = '24';

// A plausible release year; the API refuses any other (GAME_YEAR_MIN / MAX in api/src/modules/games/games.type.ts).
export const GAME_YEAR_MIN = 1870;
export const GAME_YEAR_MAX = 2100;

export const gameFormatSchema = mixed<GameFormatUtil>().oneOf(Object.values(GameFormatUtil)).nullable().defined();

export const GAME_YEAR_RANGE_MESSAGE = `Year must be between ${GAME_YEAR_MIN} and ${GAME_YEAR_MAX}`;

export const gameYearSchema = number()
  .integer('Year must be a whole number')
  .min(GAME_YEAR_MIN, GAME_YEAR_RANGE_MESSAGE)
  .max(GAME_YEAR_MAX, GAME_YEAR_RANGE_MESSAGE)
  .nullable()
  .defined();

// The facts a game's card shows under its name.
type GameCardFacts = Pick<GameApiModel, 'platform' | 'year'>;

// A game's short facts on its cards: the platform and the year ("Switch · 2023"); empty ones are left out by the card.
export function gameCardDetails({ platform, year }: GameCardFacts): CardDetailsUtil {
  return [platform?.name ?? null, year === null ? null : String(year)];
}

export const GAME_FORMAT_OPTIONS = fixedSetOptions(GAME_FORMAT_LABELS);
