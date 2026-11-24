import { number, string } from 'yup';
import type { LegoSetApiModel } from '@app-types/models';
import type { CardDetailsUtil } from '@app-types/utility';

// The API's caps (api/src/modules/lego/lego.schema.ts).
export const SET_NUMBER_MAX_LENGTH = 20;
export const PIECE_COUNT_MIN = 1;
export const PIECE_COUNT_MAX = 100_000;
export const LEGO_YEAR_MIN = 1949;
export const LEGO_YEAR_MAX = 2100;

// How many sets a page of the list holds.
export const LEGO_SET_PAGE_SIZE = '24';

// The set number as typed, the form's field and the payload's.
export const setNumberTextSchema = string()
  .trim()
  .max(SET_NUMBER_MAX_LENGTH, `Set number must be at most ${SET_NUMBER_MAX_LENGTH} characters`);

// In a payload: as typed, or null when left empty.
export const setNumberSchema = setNumberTextSchema.nullable().defined();

export const pieceCountSchema = number()
  .integer('Pieces must be a whole number')
  .min(PIECE_COUNT_MIN, `Pieces must be at least ${PIECE_COUNT_MIN}`)
  .max(PIECE_COUNT_MAX, `Pieces must be at most ${PIECE_COUNT_MAX}`)
  .nullable()
  .defined();

export const legoYearSchema = number()
  .integer('Year must be a whole number')
  .min(LEGO_YEAR_MIN, `Year must be ${LEGO_YEAR_MIN} or later`)
  .max(LEGO_YEAR_MAX, `Year must be ${LEGO_YEAR_MAX} or earlier`)
  .nullable()
  .defined();

// The facts a set's card shows under its name.
type LegoSetCardFacts = Pick<LegoSetApiModel, 'setNumber' | 'year'>;

// What a set's card shows under its name: its set number and its year, whichever it has.
export function legoSetCardDetails({ setNumber, year }: LegoSetCardFacts): CardDetailsUtil {
  return [setNumber, year === null ? null : String(year)];
}
