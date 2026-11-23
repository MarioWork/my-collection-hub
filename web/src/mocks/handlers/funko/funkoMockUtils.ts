import { SectionUtil } from '@app-types/utility';
import { referenceRefusal as sectionReferenceRefusal, type MockReferenceChecks } from '@mocks/mockEntryBodies';
import { badRequest, entryNotFound, VALIDATION_MESSAGE } from '@mocks/mockResponses';
import { mockStore } from '@mocks/mockStore';
import type { MockFunkoRow } from '@mocks/mockStore.type';

// The API's 409 message for a duplicate funko.
export const DUPLICATE_FUNKO_MESSAGE = 'This funko already exists';
type ReferenceCandidate = { categoryId: number; seriesId: number };

const FUNKO_REFERENCE_CHECKS: MockReferenceChecks<ReferenceCandidate> = {
  categoryId: { label: 'Category', rows: () => mockStore.categories },
  seriesId: { label: 'Series', rows: () => mockStore.series },
};

// The funko a write aims at, or the response the API gives instead.
type FunkoLookup = { funko: MockFunkoRow } | { refusal: Response };

// The fields that make two funkos the same one, as the API's unique index has them.
type FunkoIdentity = Pick<MockFunkoRow, 'categoryId' | 'number' | 'name' | 'isChase' | 'exclusive'>;

// Every funko has a series: a body that leaves it out (on a create) or clears it gets the API's 400 (its schema's
// generic validation message). `seriesId` is
// what came over the wire, so it is checked as unknown.
export function missingSeriesRefusal(seriesId: unknown): Response | undefined {
  const isGiven = typeof seriesId === 'number';

  return isGiven ? undefined : badRequest(VALIDATION_MESSAGE);
}

// Why this funko may not use the body's category or series, a Funko one each (a 400, as the API answers), or undefined.
export function referenceRefusal(candidate: ReferenceCandidate): Response | undefined {
  return sectionReferenceRefusal(SectionUtil.FUNKO, candidate, FUNKO_REFERENCE_CHECKS);
}

// The funko a write aims at, or the API's 404 when there is none.
export function findFunko(funkoId: string): FunkoLookup {
  const funko = mockStore.funkos.find((candidate) => String(candidate.id) === funkoId);

  if (!funko) return { refusal: entryNotFound(SectionUtil.FUNKO, funkoId) };

  return { funko };
}

// Another funko with the same identity; `selfId` leaves out the funko being edited.
export function findDuplicate(candidate: FunkoIdentity, selfId?: number): MockFunkoRow | undefined {
  return mockStore.funkos.find(
    (funko) =>
      funko.id !== selfId &&
      funko.categoryId === candidate.categoryId &&
      funko.number === candidate.number &&
      funko.name === candidate.name &&
      funko.isChase === candidate.isChase &&
      funko.exclusive === candidate.exclusive,
  );
}
