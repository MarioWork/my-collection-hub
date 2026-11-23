import { object, string, type InferType } from 'yup';
import type { NamedApiModel, StatueApiModel } from '@app-types/models';
import type { CreateStatue } from '@services/statueService/statueService.type';
import { statueNameSchema } from '@utils/statueUtils';

// The picks are select values: the id as a string, '' for none.
export const statueFormSchema = object({
  name: statueNameSchema,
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

const NONE = '';

function idOrNull(value: string): number | null {
  return value === NONE ? null : Number(value);
}

function idValue(row: NamedApiModel | null): string {
  return row ? String(row.id) : NONE;
}

// Empty for Add, the statue's own values for Edit.
export function getInitialStatueValues(statue: StatueApiModel | null): StatueFormValues {
  return {
    name: statue?.name ?? '',
    categoryId: idValue(statue?.category ?? null),
    makerId: idValue(statue?.maker ?? null),
    scaleId: idValue(statue?.scale ?? null),
  };
}

export function toStatuePayload(values: StatueFormValues): CreateStatue {
  return {
    name: values.name.trim(),
    categoryId: idOrNull(values.categoryId),
    makerId: idOrNull(values.makerId),
    scaleId: idOrNull(values.scaleId),
  };
}
