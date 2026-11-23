import { SectionUtil } from '@app-types/utility';
import { hasOnlyFields, referenceRefusal, type MockReferenceChecks } from '@mocks/mockEntryBodies';
import { badRequest, VALIDATION_MESSAGE } from '@mocks/mockResponses';
import { mockStore } from '@mocks/mockStore';
import type { UpdateStatue } from '@services/statueService/statueService.type';

// The fields a statue body may send (api/src/modules/statues/statues.schema.ts).
const STATUE_FIELDS = ['name', 'categoryId', 'makerId', 'scaleId'] as const;

const STATUE_REFERENCE_CHECKS: MockReferenceChecks<UpdateStatue> = {
  categoryId: { label: 'Category', rows: () => mockStore.categories },
  makerId: { label: 'Maker', rows: () => mockStore.makers },
  scaleId: { label: 'Scale', rows: () => mockStore.scales },
};

// The API's 400s for a statue body: a field it does not know (validation), or a category, maker or scale that is
// not one of the Statues section's.
export function statueRefusal(body: UpdateStatue): Response | undefined {
  if (!hasOnlyFields(body, STATUE_FIELDS)) return badRequest(VALIDATION_MESSAGE);

  return referenceRefusal(SectionUtil.STATUES, body, STATUE_REFERENCE_CHECKS);
}

export function findStatue(statueId: string | readonly string[] | undefined) {
  return mockStore.statues.find((statue) => String(statue.id) === String(statueId));
}
