import { SectionUtil } from '@app-types/utility';
import { hasOnlyFields, isWholeNumberIn, referenceRefusal, type MockReferenceChecks } from '@mocks/mockEntryBodies';
import { badRequest, conflict, VALIDATION_MESSAGE } from '@mocks/mockResponses';
import { mockStore } from '@mocks/mockStore';
import type { UpdateLegoSet } from '@services/legoSetService/legoSetService.type';
import {
  LEGO_YEAR_MAX,
  LEGO_YEAR_MIN,
  PIECE_COUNT_MAX,
  PIECE_COUNT_MIN,
  SET_NUMBER_MAX_LENGTH,
} from '@utils/legoSetUtils';

// The fields a set body may send (api/src/modules/lego/lego.schema.ts).
const LEGO_SET_FIELDS = ['name', 'categoryId', 'setNumber', 'pieceCount', 'year'] as const;

// Lego's managed list is its categories, called themes.
const LEGO_REFERENCE_CHECKS: MockReferenceChecks<UpdateLegoSet> = {
  categoryId: { label: 'Category', rows: () => mockStore.categories },
};

// A set number as the API's schema takes it: left out, null, or 1 to 20 characters once trimmed (blank is refused,
// not read as none).
function isSetNumberAccepted(setNumber: unknown): boolean {
  if (setNumber === undefined || setNumber === null) return true;
  if (typeof setNumber !== 'string') return false;

  const length = setNumber.trim().length;

  return length > 0 && length <= SET_NUMBER_MAX_LENGTH;
}

// The API's 400s for a set body: a field it does not know, a set number, pieces or year its schema refuses (validation), or a category (theme)
// that is not one of the Lego section's.
export function legoSetRefusal(body: UpdateLegoSet): Response | undefined {
  const isValid =
    hasOnlyFields(body, LEGO_SET_FIELDS) &&
    isSetNumberAccepted(body.setNumber) &&
    isWholeNumberIn(body.pieceCount, PIECE_COUNT_MIN, PIECE_COUNT_MAX) &&
    isWholeNumberIn(body.year, LEGO_YEAR_MIN, LEGO_YEAR_MAX);

  if (!isValid) return badRequest(VALIDATION_MESSAGE);

  return referenceRefusal(SectionUtil.LEGO, body, LEGO_REFERENCE_CHECKS);
}

// The body with its set number trimmed, as the API's schema stores it.
export function withTrimmedSetNumber<Body extends UpdateLegoSet>(body: Body): Body {
  if (typeof body.setNumber !== 'string') return body;

  return { ...body, setNumber: body.setNumber.trim() };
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
