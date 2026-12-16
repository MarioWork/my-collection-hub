import { boolean, number, string } from 'yup';
import { FUNKO_TYPE_LABELS, FunkoTypeUtil } from '@app-types/utility';
import { fixedSetOptions } from './fixedSetUtils';
import { FUNKO_BARCODE_PATTERN, normalizeFunkoBarcode } from './funkoBarcodeUtils';

// As the API caps them.
const FUNKO_NUMBER_MAX_LENGTH = 20;
const FUNKO_EXCLUSIVE_MAX_LENGTH = 100;
const CHASE_LABEL = 'Chase';
const EXCLUSIVE_LABEL = 'Exclusive';

export const funkoNumberSchema = string()
  .trim()
  .required('Number is required')
  .max(FUNKO_NUMBER_MAX_LENGTH, `Number must be at most ${FUNKO_NUMBER_MAX_LENGTH} characters`);

export const funkoTypeSchema = string<FunkoTypeUtil>()
  .oneOf(Object.values(FunkoTypeUtil), 'Pick a type')
  .required('Type is required');

// The types as the form's dropdown and the list's filter offer them.
export const FUNKO_TYPE_OPTIONS = fixedSetOptions(FUNKO_TYPE_LABELS);

export const FUNKO_SERIES_REQUIRED_MESSAGE = 'Series is required';
const PICK_A_SERIES_MESSAGE = 'Pick a series';

// Required, like the category: every funko has a series.
export const funkoSeriesIdSchema = number()
  .typeError(PICK_A_SERIES_MESSAGE)
  .integer()
  .positive(PICK_A_SERIES_MESSAGE)
  .required(FUNKO_SERIES_REQUIRED_MESSAGE);

export const FUNKO_CATEGORY_REQUIRED_MESSAGE = 'Category is required';

export const funkoCategoryIdSchema = number()
  .typeError('Pick a category')
  .integer()
  .positive('Pick a category')
  .required(FUNKO_CATEGORY_REQUIRED_MESSAGE);

export const funkoIsChaseSchema = boolean().required();

export const funkoExclusiveSchema = string()
  .trim()
  .max(FUNKO_EXCLUSIVE_MAX_LENGTH, `Exclusive must be at most ${FUNKO_EXCLUSIVE_MAX_LENGTH} characters`)
  .defined()
  .default('');

const FUNKO_BARCODE_MESSAGE = 'A barcode is 8 to 14 digits';

function isEmptyOrBarcode(value: string | undefined): boolean {
  return !value || FUNKO_BARCODE_PATTERN.test(value);
}

// Optional; typed with spaces or hyphens or read by the camera, sent as digits only. Empty means none.
export const funkoBarcodeSchema = string()
  .trim()
  .transform(normalizeFunkoBarcode)
  .test('barcode', FUNKO_BARCODE_MESSAGE, isEmptyOrBarcode)
  .defined()
  .default('');

// What a one-line funko label reads: the number and name, plus what sets a chase or an exclusive apart.
type LabelledFunko = { number: string; name: string; isChase: boolean; exclusive: string };

// "Chase", "Exclusive: SDCC", both, or nothing for a regular release.
function distinguishingMarksOf({ isChase, exclusive }: LabelledFunko): string[] {
  const marks: string[] = [];

  if (isChase) marks.push(CHASE_LABEL);
  if (exclusive) marks.push(`${EXCLUSIVE_LABEL}: ${exclusive}`);

  return marks;
}

// "#78 Thanos", "#78 Thanos (Chase)", "#78 Thanos (Exclusive: SDCC)": a regular, a chase and an exclusive of the same
// number and name never read the same in a line of text.
export function funkoLabelOf(funko: LabelledFunko): string {
  const base = `#${funko.number} ${funko.name}`;
  const marks = distinguishingMarksOf(funko);

  return marks.length === 0 ? base : `${base} (${marks.join(', ')})`;
}
