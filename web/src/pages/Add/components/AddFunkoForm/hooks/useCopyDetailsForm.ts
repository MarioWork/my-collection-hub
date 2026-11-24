import { yupResolver } from '@hookform/resolvers/yup';
import { itemFormSchema, newItemFormValues, toItemPayload, type ItemFormValues } from '@components/ItemFormFields';
import { useFormCompat } from '@hooks/useFormCompat';
import type { AddCopy } from '../../../addUtils';

// The one set of copy details on the Add page (how many, condition, price, date, tags, notes): every ticked
// collection gets a copy holding them. Its own little form, the same fields as editing an item later; Save reads it
// with `readCopy`, which shows its errors and answers null when it does not pass.
export function useCopyDetailsForm(initialTagIds: number[]) {
  const { control, handleSubmit } = useFormCompat<ItemFormValues>({
    defaultValues: newItemFormValues(initialTagIds),
    resolver: yupResolver(itemFormSchema),
  });

  const readCopy = async (): Promise<AddCopy | null> => {
    let copy: AddCopy | null = null;

    await handleSubmit((values) => {
      copy = toItemPayload(values);
    })();

    return copy;
  };

  return { control, readCopy };
}
