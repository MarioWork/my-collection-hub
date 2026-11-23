import { MediaFormatUtil, MediaTypeUtil, SectionUtil } from '@app-types/utility';
import { badRequest } from '@mocks/mockResponses';
import { mockStore } from '@mocks/mockStore';
import type { MockSectionRow } from '@mocks/mockStore.type';
import type { UpdateMediaTitle } from '@services/mediaService/mediaService.type';
import { MEDIA_YEAR_MAX, MEDIA_YEAR_MIN } from '@utils/mediaUtils';

const VALIDATION_MESSAGE = 'Request validation failed';

type ReferenceIds = Pick<UpdateMediaTitle, 'categoryId' | 'platformId'>;

type MockReferenceRow = MockSectionRow & { id: number };

type ReferenceCheck = { label: string; rows: () => MockReferenceRow[] };

const REFERENCE_CHECKS: Record<keyof ReferenceIds, ReferenceCheck> = {
  categoryId: { label: 'Category', rows: () => mockStore.categories },
  platformId: { label: 'Platform', rows: () => mockStore.platforms },
};

const MEDIA_TYPES: unknown[] = Object.values(MediaTypeUtil);
const MEDIA_FORMATS: unknown[] = Object.values(MediaFormatUtil);

function isAllowed(value: unknown, allowed: unknown[]): boolean {
  return value === undefined || value === null || allowed.includes(value);
}

function isYearInRange(year: number | null | undefined): boolean {
  if (year === undefined || year === null) return true;

  return Number.isInteger(year) && year >= MEDIA_YEAR_MIN && year <= MEDIA_YEAR_MAX;
}

// The API's 400s for a title body: a type, format or year it refuses (validation), or a category or platform that is
// not one of the Media section's.
export function mediaTitleRefusal(body: UpdateMediaTitle): Response | undefined {
  const isValid =
    isAllowed(body.type, MEDIA_TYPES) && isAllowed(body.format, MEDIA_FORMATS) && isYearInRange(body.year);

  if (!isValid) return badRequest(VALIDATION_MESSAGE);

  for (const [field, check] of Object.entries(REFERENCE_CHECKS) as [keyof ReferenceIds, ReferenceCheck][]) {
    const id = body[field];
    const isSet = id !== undefined && id !== null;
    const exists = check.rows().some((row) => row.id === id && row.section === SectionUtil.MEDIA);

    if (isSet && !exists) return badRequest(`${check.label} ${id} does not exist in the title's section (Media)`);
  }

  return undefined;
}

export function findMediaTitle(titleId: string | readonly string[] | undefined) {
  return mockStore.mediaTitles.find((title) => String(title.id) === String(titleId));
}
