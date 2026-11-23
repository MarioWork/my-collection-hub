import type { ReactNode } from 'react';
import { Controller, type Control, type FieldValues, type Path } from 'react-hook-form';
import { Field, FieldDescription, FieldError, FieldLabel } from '@components/ui/field';
import { NativeSelect, NativeSelectOption } from '@components/ui/native-select';
import { NONE } from '@utils/formValueUtils';

// One choice: a managed list's value (its id), or a fixed value (a title's type).
export type OptionalSelectOption = { id: number | string; name: string };

type Props<Values extends FieldValues> = {
  control: Control<Values>;
  // A field that holds the picked id as a string, '' for none.
  name: Path<Values>;
  label: string;
  idPrefix: string;
  // The managed list's values (a category, a maker, a scale...) or a fixed set's.
  options: OptionalSelectOption[];
  // The first option, which leaves the field empty: "No maker".
  noneLabel: string;
  description?: ReactNode;
};

// One optional pick from a managed list, in a react-hook-form form: a native select (the OS picker on phones) whose
// first option leaves it empty. Its hint and error are tied to it.
function OptionalSelectField<Values extends FieldValues>({
  control,
  name,
  label,
  idPrefix,
  options,
  noneLabel,
  description,
}: Props<Values>) {
  const selectId = `${idPrefix}-${name}`;
  const descriptionId = `${selectId}-description`;
  const errorId = `${selectId}-error`;

  return (
    <Controller
      control={control}
      name={name}
      render={({ field: { value, ...field }, fieldState }) => {
        const isInvalid = fieldState.error !== undefined;
        const describedBy = [description ? descriptionId : null, isInvalid ? errorId : null].filter(Boolean);

        return (
          <Field data-invalid={isInvalid || undefined}>
            <FieldLabel htmlFor={selectId}>{label}</FieldLabel>
            <NativeSelect
              {...field}
              id={selectId}
              value={value ?? NONE}
              aria-invalid={isInvalid || undefined}
              aria-describedby={describedBy.length > 0 ? describedBy.join(' ') : undefined}
            >
              <NativeSelectOption value={NONE}>{noneLabel}</NativeSelectOption>
              {options.map((option) => (
                <NativeSelectOption key={option.id} value={String(option.id)}>
                  {option.name}
                </NativeSelectOption>
              ))}
            </NativeSelect>
            {description ? <FieldDescription id={descriptionId}>{description}</FieldDescription> : null}
            <FieldError id={errorId} errors={fieldState.error ? [fieldState.error] : undefined} />
          </Field>
        );
      }}
    />
  );
}

export default OptionalSelectField;
