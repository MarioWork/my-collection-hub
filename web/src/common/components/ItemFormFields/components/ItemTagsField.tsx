import { Controller, type Control } from 'react-hook-form';
import type { NamedApiModel } from '@app-types/models';
import TagPicker from '@components/TagPicker';
import { Field, FieldLabel } from '@components/ui/field';
import type { ItemFormValues } from '../itemFormUtils';
import { useSectionPaths } from '@hooks/useSectionPaths';

type Props = {
  control: Control<ItemFormValues>;
  tags: NamedApiModel[];
  id: string;
};

function ItemTagsField({ control, tags, id }: Props) {
  const sectionPaths = useSectionPaths();

  return (
    <Controller
      control={control}
      name="tagIds"
      render={({ field: { value, onChange } }) => (
        <Field>
          <FieldLabel htmlFor={id}>Tags</FieldLabel>
          <TagPicker
            createActionPath={sectionPaths.tags.BASE}
            id={id}
            tags={tags}
            value={tags.filter((tag) => value.includes(tag.id))}
            onChange={(next) => onChange(next.map((tag) => tag.id))}
          />
        </Field>
      )}
    />
  );
}

export default ItemTagsField;
