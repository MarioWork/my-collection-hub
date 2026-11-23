import type { Control } from 'react-hook-form';
import OptionalSelectField from '@components/OptionalSelectField';
import TextField from '@components/TextField';
import { FieldGroup } from '@components/ui/field';
import { MEDIA_FORMAT_OPTIONS, MEDIA_TYPE_OPTIONS } from '@utils/mediaUtils';
import type { MediaTitleFormOptions, MediaTitleFormValues } from './mediaFormUtils';

type Props = {
  control: Control<MediaTitleFormValues>;
  idPrefix: string;
  options: MediaTitleFormOptions;
};

// A title's own fields, shared by Add and Edit: the name (the one required field), then category, type, format,
// platform (for games, from its managed list) and year, each of them optional.
function MediaFormFields({ control, idPrefix, options }: Props) {
  return (
    <FieldGroup>
      <TextField control={control} name="name" label="Name" idPrefix={idPrefix} placeholder="Blade Runner" />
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
        name="type"
        label="Media type"
        idPrefix={idPrefix}
        options={MEDIA_TYPE_OPTIONS}
        noneLabel="No media type"
      />
      <OptionalSelectField
        control={control}
        name="format"
        label="Format"
        idPrefix={idPrefix}
        options={MEDIA_FORMAT_OPTIONS}
        noneLabel="No format"
      />
      <OptionalSelectField
        control={control}
        name="platformId"
        label="Platform"
        idPrefix={idPrefix}
        options={options.platforms}
        noneLabel="No platform"
        description="For games: what it runs on."
      />
      <TextField
        control={control}
        name="year"
        label="Year"
        idPrefix={idPrefix}
        placeholder="1982"
        inputMode="numeric"
      />
    </FieldGroup>
  );
}

export default MediaFormFields;
