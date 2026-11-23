import { MediaFormatUtil, MediaTypeUtil, SectionUtil } from '@app-types/utility';
import {
  hasOnlyFields,
  isAllowedValue,
  isWholeNumberIn,
  referenceRefusal,
  type MockReferenceChecks,
} from '@mocks/mockEntryBodies';
import { badRequest, VALIDATION_MESSAGE } from '@mocks/mockResponses';
import { mockStore } from '@mocks/mockStore';
import type { UpdateMediaTitle } from '@services/mediaService/mediaService.type';
import { MEDIA_YEAR_MAX, MEDIA_YEAR_MIN } from '@utils/mediaUtils';

const MEDIA_REFERENCE_CHECKS: MockReferenceChecks<UpdateMediaTitle> = {
  categoryId: { label: 'Category', rows: () => mockStore.categories },
  platformId: { label: 'Platform', rows: () => mockStore.platforms },
};

// The fields a title body may send (api/src/modules/media/media.schema.ts).
const MEDIA_FIELDS = ['name', 'categoryId', 'type', 'format', 'platformId', 'year'] as const;

const MEDIA_TYPES = Object.values(MediaTypeUtil);
const MEDIA_FORMATS = Object.values(MediaFormatUtil);

// The API's 400s for a title body: a field it does not know, a type, format or year it refuses (validation), or a category or platform that is
// not one of the Media section's.
export function mediaTitleRefusal(body: UpdateMediaTitle): Response | undefined {
  const isValid =
    hasOnlyFields(body, MEDIA_FIELDS) &&
    isAllowedValue(body.type, MEDIA_TYPES) &&
    isAllowedValue(body.format, MEDIA_FORMATS) &&
    isWholeNumberIn(body.year, MEDIA_YEAR_MIN, MEDIA_YEAR_MAX);

  if (!isValid) return badRequest(VALIDATION_MESSAGE);

  return referenceRefusal(SectionUtil.MEDIA, body, MEDIA_REFERENCE_CHECKS);
}

export function findMediaTitle(titleId: string | readonly string[] | undefined) {
  return mockStore.mediaTitles.find((title) => String(title.id) === String(titleId));
}
