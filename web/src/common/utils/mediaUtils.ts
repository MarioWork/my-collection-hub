import { mixed, number } from 'yup';
import type { MediaTitleApiModel } from '@app-types/models';
import {
  MEDIA_FORMAT_LABELS,
  MEDIA_TYPE_LABELS,
  MediaFormatUtil,
  MediaTypeUtil,
  type CardDetailsUtil,
} from '@app-types/utility';
import { fixedSetOptions } from './fixedSetUtils';

// How many titles a page of the list holds.
export const MEDIA_PAGE_SIZE = '24';

// A plausible release year; the API refuses any other (MEDIA_YEAR_MIN / MAX in api/src/modules/media/media.type.ts).
export const MEDIA_YEAR_MIN = 1870;
export const MEDIA_YEAR_MAX = 2100;

export const mediaTypeSchema = mixed<MediaTypeUtil>().oneOf(Object.values(MediaTypeUtil)).nullable().defined();

export const mediaFormatSchema = mixed<MediaFormatUtil>().oneOf(Object.values(MediaFormatUtil)).nullable().defined();

export const MEDIA_YEAR_RANGE_MESSAGE = `Year must be between ${MEDIA_YEAR_MIN} and ${MEDIA_YEAR_MAX}`;

export const mediaYearSchema = number()
  .integer('Year must be a whole number')
  .min(MEDIA_YEAR_MIN, MEDIA_YEAR_RANGE_MESSAGE)
  .max(MEDIA_YEAR_MAX, MEDIA_YEAR_RANGE_MESSAGE)
  .nullable()
  .defined();

// The facts a title's card shows under its name.
type MediaTitleCardFacts = Pick<MediaTitleApiModel, 'year' | 'format'>;

// A title's short facts on its cards: the year and the format ("1979 · 4K"); empty ones are left out by the card.
export function mediaTitleCardDetails({ year, format }: MediaTitleCardFacts): CardDetailsUtil {
  return [year === null ? null : String(year), format === null ? null : MEDIA_FORMAT_LABELS[format]];
}

export const MEDIA_TYPE_OPTIONS = fixedSetOptions(MEDIA_TYPE_LABELS);
export const MEDIA_FORMAT_OPTIONS = fixedSetOptions(MEDIA_FORMAT_LABELS);
