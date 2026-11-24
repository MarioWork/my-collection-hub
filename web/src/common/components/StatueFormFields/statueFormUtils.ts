import { object, string, type InferType } from 'yup';
import type { NamedApiModel, StatueApiModel } from '@app-types/models';
import type { StatueFields } from '@services/statueService/statueService.type';
import { entryNameSchema } from '@utils/entryUtils';
import { numberOrNull, numberText } from '@utils/formValueUtils';

// The picks are select values: the id as a string, '' for none.
export const statueFormSchema = object({
  name: entryNameSchema,
  categoryId: string().defined(),
  makerId: string().defined(),
  scaleId: string().defined(),
});

export type StatueFormValues = InferType<typeof statueFormSchema>;

// What the form's dropdowns offer: the Statues section's managed lists.
export type StatueFormOptions = {
  categories: NamedApiModel[];
  makers: NamedApiModel[];
  scales: NamedApiModel[];
};

// Empty for Add, the statue's own values for Edit.
export function getInitialStatueValues(statue: StatueApiModel | null): StatueFormValues {
  return {
    name: statue?.name ?? '',
    categoryId: numberText(statue?.category?.id),
    makerId: numberText(statue?.maker?.id),
    scaleId: numberText(statue?.scale?.id),
  };
}

export function toStatuePayload(values: StatueFormValues): StatueFields {
  return {
    name: values.name.trim(),
    categoryId: numberOrNull(values.categoryId),
    makerId: numberOrNull(values.makerId),
    scaleId: numberOrNull(values.scaleId),
  };
}
