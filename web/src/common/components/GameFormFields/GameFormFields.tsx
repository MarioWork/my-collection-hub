import type { Control } from 'react-hook-form';
import OptionalSelectField from '@components/OptionalSelectField';
import TextField from '@components/TextField';
import { FieldGroup } from '@components/ui/field';
import { GAME_FORMAT_OPTIONS } from '@utils/gameUtils';
import type { GameFormOptions, GameFormValues } from './gameFormUtils';

type Props = {
  control: Control<GameFormValues>;
  idPrefix: string;
  options: GameFormOptions;
};

// A game's own fields, shared by Add and Edit: the name (the one required field), then genre, platform (from its
// managed list), format and year, each of them optional.
function GameFormFields({ control, idPrefix, options }: Props) {
  return (
    <FieldGroup>
      <TextField control={control} name="name" label="Name" idPrefix={idPrefix} placeholder="Elden Ring" />
      <OptionalSelectField
        control={control}
        name="categoryId"
        label="Genre"
        idPrefix={idPrefix}
        options={options.categories}
        noneLabel="No genre"
      />
      <OptionalSelectField
        control={control}
        name="platformId"
        label="Platform"
        idPrefix={idPrefix}
        options={options.platforms}
        noneLabel="No platform"
      />
      <OptionalSelectField
        control={control}
        name="format"
        label="Format"
        idPrefix={idPrefix}
        options={GAME_FORMAT_OPTIONS}
        noneLabel="No format"
      />
      <TextField
        control={control}
        name="year"
        label="Year"
        idPrefix={idPrefix}
        placeholder="2022"
        inputMode="numeric"
      />
    </FieldGroup>
  );
}

export default GameFormFields;
