import type { Control } from 'react-hook-form';
import OptionalSelectField from '@components/OptionalSelectField';
import TextField from '@components/TextField';
import { FieldGroup } from '@components/ui/field';
import { BOOK_FORMAT_OPTIONS } from '@utils/bookUtils';
import type { BookFormOptions, BookFormValues } from './bookFormUtils';

type Props = {
  control: Control<BookFormValues>;
  idPrefix: string;
  options: BookFormOptions;
};

// A book's own fields, shared by Add and Edit: the name (the one required field), then category, author and series,
// each picked from its managed list (Configurations) or left empty, the format, the volume number and the ISBN.
function BookFormFields({ control, idPrefix, options }: Props) {
  return (
    <FieldGroup>
      <TextField control={control} name="name" label="Name" idPrefix={idPrefix} placeholder="The Colour of Magic" />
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
        name="authorId"
        label="Author"
        idPrefix={idPrefix}
        options={options.authors}
        noneLabel="No author"
      />
      <OptionalSelectField
        control={control}
        name="seriesId"
        label="Series"
        idPrefix={idPrefix}
        options={options.series}
        noneLabel="No series"
      />
      <TextField
        control={control}
        name="volumeNumber"
        label="Volume"
        idPrefix={idPrefix}
        placeholder="1"
        inputMode="numeric"
      />
      <OptionalSelectField
        control={control}
        name="format"
        label="Book format"
        idPrefix={idPrefix}
        options={BOOK_FORMAT_OPTIONS}
        noneLabel="No book format"
      />
      <TextField
        control={control}
        name="isbn"
        label="ISBN"
        idPrefix={idPrefix}
        placeholder="978-0-552-12475-1"
        description="10 or 13 digits, with or without hyphens."
        isPlainText
      />
    </FieldGroup>
  );
}

export default BookFormFields;
