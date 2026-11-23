import type { Control } from 'react-hook-form';
import OptionalSelectField from '@components/OptionalSelectField';
import TextField from '@components/TextField';
import { FieldGroup } from '@components/ui/field';
import type { StatueFormOptions, StatueFormValues } from './statueFormUtils';

type Props = {
  control: Control<StatueFormValues>;
  idPrefix: string;
  options: StatueFormOptions;
};

// A statue's own fields, shared by Add and Edit: the name (the one required field), then category, maker and scale,
// each picked from its managed list (Configurations) or left empty.
function StatueFormFields({ control, idPrefix, options }: Props) {
  return (
    <FieldGroup>
      <TextField control={control} name="name" label="Name" idPrefix={idPrefix} placeholder="Iron Man Mark III" />
      <OptionalSelectField
        control={control}
        name="categoryId"
        label="Category"
        idPrefix={idPrefix}
        options={options.categories}
        noneLabel="No category"
      />
      <OptionalSelectField
        control={control}
        name="makerId"
        label="Maker"
        idPrefix={idPrefix}
        options={options.makers}
        noneLabel="No maker"
      />
      <OptionalSelectField
        control={control}
        name="scaleId"
        label="Scale"
        idPrefix={idPrefix}
        options={options.scales}
        noneLabel="No scale"
      />
    </FieldGroup>
  );
}

export default StatueFormFields;
