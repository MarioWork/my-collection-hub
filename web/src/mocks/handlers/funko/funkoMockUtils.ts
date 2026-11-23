import { badRequest, notFound } from '@mocks/mockResponses';
import { mockStore } from '@mocks/mockStore';
import type { MockFunkoRow } from '@mocks/mockStore.type';

// The API's 409 messages for a duplicate funko.
export const DUPLICATE_FUNKO_MESSAGE = 'This funko already exists';
export const DUPLICATE_BARCODE_MESSAGE = 'This barcode belongs to another funko';
// The API refuses a body without a series in its schema, so it answers with its generic validation message.
const VALIDATION_MESSAGE = 'Request validation failed';

type BarcodeCandidate = { barcode: string | null };
type ReferenceCandidate = { categoryId: number; seriesId: number };

// The funko a write aims at, or the response the API gives instead.
type FunkoLookup = { funko: MockFunkoRow } | { refusal: Response };

// The fields that make two funkos the same one, as the API's unique index has them.
type FunkoIdentity = Pick<MockFunkoRow, 'categoryId' | 'number' | 'name' | 'isChase' | 'exclusive'>;

// Another funko with the same barcode; `selfId` leaves out the funko being edited.
export function findBarcodeTwin(candidate: BarcodeCandidate, selfId?: number): MockFunkoRow | undefined {
  if (!candidate.barcode) return undefined;

  return mockStore.funkos.find((funko) => funko.id !== selfId && funko.barcode === candidate.barcode);
}

// Every funko has a series: a body that leaves it out (on a create) or clears it gets the API's 400. `seriesId` is
// what came over the wire, so it is checked as unknown.
export function missingSeriesRefusal(seriesId: unknown): Response | undefined {
  const isGiven = typeof seriesId === 'number';

  return isGiven ? undefined : badRequest(VALIDATION_MESSAGE);
}

// Why this funko may not use the body's category or series (a 400, as the API answers), or undefined.
export function referenceRefusal(candidate: ReferenceCandidate): Response | undefined {
  const hasCategory = mockStore.categories.some((row) => row.id === candidate.categoryId);

  if (!hasCategory) return badRequest(`Category ${candidate.categoryId} does not exist`);

  const hasSeries = mockStore.series.some((row) => row.id === candidate.seriesId);

  if (!hasSeries) return badRequest(`Series ${candidate.seriesId} does not exist`);

  return undefined;
}

// The funko a write aims at, or the API's 404 when there is none.
export function findFunko(funkoId: string): FunkoLookup {
  const funko = mockStore.funkos.find((candidate) => String(candidate.id) === funkoId);

  if (!funko) return { refusal: notFound('Funko', funkoId) };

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
