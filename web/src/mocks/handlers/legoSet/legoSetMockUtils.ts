import { SectionUtil } from '@app-types/utility';
import { badRequest, conflict } from '@mocks/mockResponses';
import { mockStore } from '@mocks/mockStore';
import type { UpdateLegoSet } from '@services/legoSetService/legoSetService.type';
import { LEGO_YEAR_MAX, LEGO_YEAR_MIN, PIECE_COUNT_MAX, PIECE_COUNT_MIN } from '@utils/legoSetUtils';

// What the API calls a set in its 404 ("Set 9 not found") and in its 409 words ("The set is in ...").
export const LEGO_SET_ENTITY = 'Set';
export const LEGO_SET_NOUN = 'set';

// The API's words for a body its schema refuses.
export const VALIDATION_MESSAGE = 'Request validation failed';

// The part of a body the API checks beyond its name: the theme (a category), the pieces and the year.
type LegoSetChecked = Pick<UpdateLegoSet, 'categoryId' | 'pieceCount' | 'year'>;

function isWholeNumberIn(value: number | null | undefined, min: number, max: number): boolean {
  if (value === undefined || value === null) return true;

  return Number.isInteger(value) && value >= min && value <= max;
}

// The API's 400s for a set body: pieces or a year out of range (validation), or a category (theme) that is not one of
// the Lego section's.
export function legoSetRefusal({ categoryId, pieceCount, year }: LegoSetChecked): Response | undefined {
  const isPieceCountValid = isWholeNumberIn(pieceCount, PIECE_COUNT_MIN, PIECE_COUNT_MAX);
  const isYearValid = isWholeNumberIn(year, LEGO_YEAR_MIN, LEGO_YEAR_MAX);

  if (!isPieceCountValid || !isYearValid) return badRequest(VALIDATION_MESSAGE);

  const isSet = categoryId !== undefined && categoryId !== null;
  const exists = mockStore.categories.some(
    (category) => category.id === categoryId && category.section === SectionUtil.LEGO,
  );

  if (isSet && !exists) return badRequest(`Category ${categoryId} does not exist in the set's section (Lego)`);

  return undefined;
}

// The API's 409 when another set already has the set number; `ownId` is the set being updated.
export function setNumberRefusal(setNumber: string | null | undefined, ownId?: number): Response | undefined {
  if (!setNumber) return undefined;

  const holder = mockStore.legoSets.find((legoSet) => legoSet.setNumber === setNumber && legoSet.id !== ownId);

  if (!holder) return undefined;

  return conflict(`Another set already has the set number ${setNumber}`, holder.id);
}

export function findLegoSet(setId: string | readonly string[] | undefined) {
  return mockStore.legoSets.find((legoSet) => String(legoSet.id) === String(setId));
}
