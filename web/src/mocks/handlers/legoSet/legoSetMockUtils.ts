import { SectionUtil } from '@app-types/utility';
import { badRequest, conflict } from '@mocks/mockResponses';
import { mockStore } from '@mocks/mockStore';
import type { UpdateLegoSet } from '@services/legoSetService/legoSetService.type';

// What the API calls a set in its 404 ("Set 9 not found") and in its 409 words ("The set is in ...").
export const LEGO_SET_ENTITY = 'Set';
export const LEGO_SET_NOUN = 'set';

// The part of a body that points at another row: the theme (a category).
type LegoSetReferences = Pick<UpdateLegoSet, 'categoryId'>;

// The API's 400 when a body points at a category (theme) that is not one of the Lego section's.
export function legoSetReferenceRefusal({ categoryId }: LegoSetReferences): Response | undefined {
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
