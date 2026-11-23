import type { Control } from 'react-hook-form';
import OptionalSelectField from '@components/OptionalSelectField';
import TextField from '@components/TextField';
import { FieldGroup } from '@components/ui/field';
import type { LegoSetFormOptions, LegoSetFormValues } from './legoSetFormUtils';

type Props = {
  control: Control<LegoSetFormValues>;
  idPrefix: string;
  options: LegoSetFormOptions;
};

// A Lego set's own fields, shared by Add and Edit: the name (the one required field), its theme (picked from the
// section's categories, Configurations) and what the box says: set number, pieces and year.
function LegoSetFormFields({ control, idPrefix, options }: Props) {
  return (
    <FieldGroup>
      <TextField control={control} name="name" label="Name" idPrefix={idPrefix} placeholder="Millennium Falcon" />
      <OptionalSelectField
        control={control}
        name="categoryId"
        label="Theme"
        idPrefix={idPrefix}
        options={options.categories}
        noneLabel="No theme"
      />
      <TextField
        control={control}
        name="setNumber"
        label="Set number"
        idPrefix={idPrefix}
        placeholder="75192"
        description="As printed on the box. Two sets never share one."
        isPlainText
      />
      <TextField
        control={control}
        name="pieceCount"
        label="Pieces"
        idPrefix={idPrefix}
        placeholder="7541"
        inputMode="numeric"
      />
      <TextField
        control={control}
        name="year"
        label="Year"
        idPrefix={idPrefix}
        placeholder="2017"
        inputMode="numeric"
      />
    </FieldGroup>
  );
}

export default LegoSetFormFields;
