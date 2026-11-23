import { object, string, type InferType } from 'yup';
import type { LegoSetApiModel, NamedApiModel } from '@app-types/models';
import type { CreateLegoSet } from '@services/legoSetService/legoSetService.type';
import {
  LEGO_YEAR_MAX,
  LEGO_YEAR_MIN,
  legoSetNameSchema,
  PIECE_COUNT_MAX,
  PIECE_COUNT_MIN,
  setNumberTextSchema,
} from '@utils/legoSetUtils';

const NONE = '';
const WHOLE_NUMBER = /^\d+$/;

// A number typed as text: empty, or digits within the range.
function wholeNumberText(label: string, min: number, max: number) {
  return string()
    .trim()
    .defined()
    .test('whole-number', `${label} must be a whole number from ${min} to ${max}`, (value) => {
      if (value === NONE) return true;

      const number = Number(value);

      return WHOLE_NUMBER.test(value) && number >= min && number <= max;
    });
}

// The fields as the inputs hold them: text, '' for none; the theme is the select's id as a string.
export const legoSetFormSchema = object({
  name: legoSetNameSchema,
  categoryId: string().defined(),
  setNumber: setNumberTextSchema.defined(),
  pieceCount: wholeNumberText('Pieces', PIECE_COUNT_MIN, PIECE_COUNT_MAX),
  year: wholeNumberText('Year', LEGO_YEAR_MIN, LEGO_YEAR_MAX),
});

export type LegoSetFormValues = InferType<typeof legoSetFormSchema>;

// What the form's dropdown offers: the Lego section's themes (its categories).
export type LegoSetFormOptions = {
  categories: NamedApiModel[];
};

function numberOrNull(value: string): number | null {
  const trimmed = value.trim();

  return trimmed === NONE ? null : Number(trimmed);
}

function textOrNull(value: string): string | null {
  const trimmed = value.trim();

  return trimmed === NONE ? null : trimmed;
}

function numberText(value: number | null | undefined): string {
  return value === null || value === undefined ? NONE : String(value);
}

// Empty for Add, the set's own values for Edit.
export function getInitialLegoSetValues(legoSet: LegoSetApiModel | null): LegoSetFormValues {
  return {
    name: legoSet?.name ?? '',
    categoryId: numberText(legoSet?.category?.id),
    setNumber: legoSet?.setNumber ?? NONE,
    pieceCount: numberText(legoSet?.pieceCount),
    year: numberText(legoSet?.year),
  };
}

export function toLegoSetPayload(values: LegoSetFormValues): CreateLegoSet {
  return {
    name: values.name.trim(),
    categoryId: numberOrNull(values.categoryId),
    setNumber: textOrNull(values.setNumber),
    pieceCount: numberOrNull(values.pieceCount),
    year: numberOrNull(values.year),
  };
}
