import { mixed, number, string } from 'yup';
import type { MediaTitleApiModel } from '@app-types/models';
import { MEDIA_FORMAT_LABELS, MEDIA_TYPE_LABELS, MediaFormatUtil, MediaTypeUtil } from '@app-types/utility';
import type { OptionalSelectOption } from '@components/OptionalSelectField';

// The API's cap on every entry's name.
export const MEDIA_TITLE_NAME_MAX_LENGTH = 150;

// How many titles a catalogue page holds.
export const MEDIA_PAGE_SIZE = '24';

// A plausible release year; the API refuses any other (MEDIA_YEAR_MIN / MAX in api/src/modules/media/media.type.ts).
export const MEDIA_YEAR_MIN = 1870;
export const MEDIA_YEAR_MAX = 2100;

export const mediaTitleNameSchema = string()
  .trim()
  .required('Name is required')
  .max(MEDIA_TITLE_NAME_MAX_LENGTH, `Name must be at most ${MEDIA_TITLE_NAME_MAX_LENGTH} characters`);

// A category or platform: optional, null when left empty.
export const mediaOptionalIdSchema = number().integer().positive().nullable().defined();

export const mediaTypeSchema = mixed<MediaTypeUtil>().oneOf(Object.values(MediaTypeUtil)).nullable().defined();

export const mediaFormatSchema = mixed<MediaFormatUtil>().oneOf(Object.values(MediaFormatUtil)).nullable().defined();

export const MEDIA_YEAR_RANGE_MESSAGE = `Year must be between ${MEDIA_YEAR_MIN} and ${MEDIA_YEAR_MAX}`;

export const mediaYearSchema = number()
  .integer('Year must be a whole number')
  .min(MEDIA_YEAR_MIN, MEDIA_YEAR_RANGE_MESSAGE)
  .max(MEDIA_YEAR_MAX, MEDIA_YEAR_RANGE_MESSAGE)
  .nullable()
  .defined();

// A title's short facts on its cards: the year and the format ("1979 · 4K"); empty ones are left out by the card.
export function mediaTitleCardDetails({
  year,
  format,
}: Pick<MediaTitleApiModel, 'year' | 'format'>): (string | null)[] {
  return [year === null ? null : String(year), format === null ? null : MEDIA_FORMAT_LABELS[format]];
}

// A fixed set's choices, in its order, each named by its label: the form's dropdowns and the list's filters.
function fixedSetOptions<Value extends string>(labels: Record<Value, string>): OptionalSelectOption[] {
  return (Object.keys(labels) as Value[]).map((value) => ({ id: value, name: labels[value] }));
}

export const MEDIA_TYPE_OPTIONS = fixedSetOptions(MEDIA_TYPE_LABELS);
export const MEDIA_FORMAT_OPTIONS = fixedSetOptions(MEDIA_FORMAT_LABELS);
