import { Controller, type Control } from 'react-hook-form';
import { Field, FieldLabel } from '@components/ui/field';
import { NativeSelect, NativeSelectOption } from '@components/ui/native-select';
import { useSection } from '@hooks/useSection';
import { sectionConditionOptions } from '@utils/itemConditionUtils';
import type { ItemFormValues } from '../itemFormUtils';

type Props = {
  control: Control<ItemFormValues>;
  id: string;
};

// Only the conditions of the section on screen (a book is never "Mint in box").
function ItemConditionField({ control, id }: Props) {
  const section = useSection();
  const conditionOptions = sectionConditionOptions(section);

  return (
    <Controller
      control={control}
      name="condition"
      render={({ field }) => (
        <Field>
          <FieldLabel htmlFor={id}>Condition</FieldLabel>
          <NativeSelect {...field} id={id}>
            <NativeSelectOption value="">Not set</NativeSelectOption>
            {conditionOptions.map(({ value, label }) => (
              <NativeSelectOption key={value} value={value}>
                {label}
              </NativeSelectOption>
            ))}
          </NativeSelect>
        </Field>
      )}
    />
  );
}

export default ItemConditionField;
