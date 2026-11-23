import { SectionUtil } from '@app-types/utility';
import { badRequest } from '@mocks/mockResponses';
import { mockStore } from '@mocks/mockStore';
import type { MockSectionRow } from '@mocks/mockStore.type';
import type { UpdateStatue } from '@services/statueService/statueService.type';

type ReferenceIds = Pick<UpdateStatue, 'categoryId' | 'makerId' | 'scaleId'>;

type MockReferenceRow = MockSectionRow & { id: number };

type ReferenceCheck = { label: string; rows: () => MockReferenceRow[] };

const REFERENCE_CHECKS: Record<keyof ReferenceIds, ReferenceCheck> = {
  categoryId: { label: 'Category', rows: () => mockStore.categories },
  makerId: { label: 'Maker', rows: () => mockStore.makers },
  scaleId: { label: 'Scale', rows: () => mockStore.scales },
};

// The API's 400 when a body points at a category, maker or scale that is not one of the Statues section's.
export function statueReferenceRefusal(ids: ReferenceIds): Response | undefined {
  for (const [field, check] of Object.entries(REFERENCE_CHECKS) as [keyof ReferenceIds, ReferenceCheck][]) {
    const id = ids[field];
    const isSet = id !== undefined && id !== null;
    const exists = check.rows().some((row) => row.id === id && row.section === SectionUtil.STATUES);

    if (isSet && !exists) return badRequest(`${check.label} ${id} does not exist in the statue's section (Statues)`);
  }

  return undefined;
}

export function findStatue(statueId: string | readonly string[] | undefined) {
  return mockStore.statues.find((statue) => String(statue.id) === String(statueId));
}
