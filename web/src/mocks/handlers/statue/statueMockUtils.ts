import { SectionUtil } from '@app-types/utility';
import { referenceRefusal, type MockReferenceChecks } from '@mocks/mockEntryBodies';
import { mockStore } from '@mocks/mockStore';
import type { UpdateStatue } from '@services/statueService/statueService.type';

const STATUE_REFERENCE_CHECKS: MockReferenceChecks<UpdateStatue> = {
  categoryId: { label: 'Category', rows: () => mockStore.categories },
  makerId: { label: 'Maker', rows: () => mockStore.makers },
  scaleId: { label: 'Scale', rows: () => mockStore.scales },
};

// The API's 400 when a body points at a category, maker or scale that is not one of the Statues section's.
export function statueReferenceRefusal(body: UpdateStatue): Response | undefined {
  return referenceRefusal(SectionUtil.STATUES, body, STATUE_REFERENCE_CHECKS);
}

export function findStatue(statueId: string | readonly string[] | undefined) {
  return mockStore.statues.find((statue) => String(statue.id) === String(statueId));
}
