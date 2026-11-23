import { object, string, type InferType } from 'yup';
import type { LegoSetApiModel, NamedApiModel } from '@app-types/models';
import type { CreateLegoSet } from '@services/legoSetService/legoSetService.type';
import { entryNameSchema } from '@utils/entryUtils';
import { NONE, numberOrNull, numberText, optionalWholeNumberText, textOrNull } from '@utils/formValueUtils';
import {
  LEGO_YEAR_MAX,
  LEGO_YEAR_MIN,
  PIECE_COUNT_MAX,
  PIECE_COUNT_MIN,
  setNumberTextSchema,
} from '@utils/legoSetUtils';

const PIECE_COUNT_MESSAGE = `Pieces must be a whole number from ${PIECE_COUNT_MIN} to ${PIECE_COUNT_MAX}`;
const YEAR_MESSAGE = `Year must be a whole number from ${LEGO_YEAR_MIN} to ${LEGO_YEAR_MAX}`;

// The fields as the inputs hold them: text, '' for none; the theme is the select's id as a string.
export const legoSetFormSchema = object({
  name: entryNameSchema,
  categoryId: string().defined(),
  setNumber: setNumberTextSchema.defined(),
  pieceCount: optionalWholeNumberText(PIECE_COUNT_MESSAGE, PIECE_COUNT_MIN, PIECE_COUNT_MAX),
  year: optionalWholeNumberText(YEAR_MESSAGE, LEGO_YEAR_MIN, LEGO_YEAR_MAX),
});

export type LegoSetFormValues = InferType<typeof legoSetFormSchema>;

// What the form's dropdown offers: the Lego section's themes (its categories).
export type LegoSetFormOptions = {
  categories: NamedApiModel[];
};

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
