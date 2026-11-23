import { object, string, type InferType } from 'yup';
import type { MediaTitleApiModel, NamedApiModel } from '@app-types/models';
import { MEDIA_FORMAT_LABELS, MEDIA_TYPE_LABELS, MediaFormatUtil, MediaTypeUtil } from '@app-types/utility';
import type { OptionalSelectOption } from '@components/OptionalSelectField';
import type { CreateMediaTitle } from '@services/mediaService/mediaService.type';
import { MEDIA_YEAR_MAX, MEDIA_YEAR_MIN, MEDIA_YEAR_RANGE_MESSAGE, mediaTitleNameSchema } from '@utils/mediaUtils';

const NONE = '';
const YEAR_PATTERN = /^\d*$/;

function isYearInRange(value: string): boolean {
  if (value === NONE) return true;

  const year = Number(value);

  return year >= MEDIA_YEAR_MIN && year <= MEDIA_YEAR_MAX;
}

// The picks are select values: the id or the fixed value as a string, '' for none. The year is typed text.
export const mediaTitleFormSchema = object({
  name: mediaTitleNameSchema,
  categoryId: string().defined(),
  type: string().defined(),
  format: string().defined(),
  platformId: string().defined(),
  year: string()
    .trim()
    .defined()
    .matches(YEAR_PATTERN, 'Year must be a number, like 1979')
    .test('year-range', MEDIA_YEAR_RANGE_MESSAGE, isYearInRange),
});

export type MediaTitleFormValues = InferType<typeof mediaTitleFormSchema>;

// What the form's dropdowns offer: the Media section's managed lists.
export type MediaTitleFormOptions = {
  categories: NamedApiModel[];
  platforms: NamedApiModel[];
};

// The fixed choices, in the order the API lists them.
export const MEDIA_TYPE_OPTIONS: OptionalSelectOption[] = Object.values(MediaTypeUtil).map((type) => ({
  id: type,
  name: MEDIA_TYPE_LABELS[type],
}));

export const MEDIA_FORMAT_OPTIONS: OptionalSelectOption[] = Object.values(MediaFormatUtil).map((format) => ({
  id: format,
  name: MEDIA_FORMAT_LABELS[format],
}));

function numberOrNull(value: string): number | null {
  return value === NONE ? null : Number(value);
}

function idValue(row: NamedApiModel | null): string {
  return row ? String(row.id) : NONE;
}

// A select value back to one of the fixed set, or null for none (the API refuses anything else).
function fixedOrNull<Value extends string>(value: string, allowed: Record<string, Value>): Value | null {
  return Object.values(allowed).find((option) => option === value) ?? null;
}

// Empty for Add, the title's own values for Edit.
export function getInitialMediaTitleValues(mediaTitle: MediaTitleApiModel | null): MediaTitleFormValues {
  return {
    name: mediaTitle?.name ?? '',
    categoryId: idValue(mediaTitle?.category ?? null),
    type: mediaTitle?.type ?? NONE,
    format: mediaTitle?.format ?? NONE,
    platformId: idValue(mediaTitle?.platform ?? null),
    year: mediaTitle?.year ? String(mediaTitle.year) : NONE,
  };
}

export function toMediaTitlePayload(values: MediaTitleFormValues): CreateMediaTitle {
  return {
    name: values.name.trim(),
    categoryId: numberOrNull(values.categoryId),
    type: fixedOrNull(values.type, MediaTypeUtil),
    format: fixedOrNull(values.format, MediaFormatUtil),
    platformId: numberOrNull(values.platformId),
    year: numberOrNull(values.year.trim()),
  };
}
