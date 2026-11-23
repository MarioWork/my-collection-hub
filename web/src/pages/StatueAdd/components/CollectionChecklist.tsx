import type { CollectionApiModel, CollectionId } from '@app-types/models';
import { Checkbox } from '@components/ui/checkbox';
import { Field, FieldLabel, FieldLegend, FieldSet } from '@components/ui/field';

type Props = {
  collections: CollectionApiModel[];
  checkedIds: CollectionId[];
  onChange: (checkedIds: CollectionId[]) => void;
};

const ID_PREFIX = 'add-statue-collection';

// Which of the section's collections the new statue goes in, one checkbox each (the default one starts ticked).
function CollectionChecklist({ collections, checkedIds, onChange }: Props) {
  const toggle = (collectionId: CollectionId, isChecked: boolean) => {
    const others = checkedIds.filter((id) => id !== collectionId);

    onChange(isChecked ? [...others, collectionId] : others);
  };

  return (
    <FieldSet>
      <FieldLegend>Add to collections</FieldLegend>
      {collections.map((collection) => {
        const checkboxId = `${ID_PREFIX}-${collection.id}`;

        return (
          <Field key={collection.id} orientation="horizontal">
            <Checkbox
              id={checkboxId}
              checked={checkedIds.includes(collection.id)}
              onCheckedChange={(value) => toggle(collection.id, value === true)}
            />
            {/* The label is part of the pointer target, at least 24 px tall (WCAG 2.2 target size). */}
            <FieldLabel htmlFor={checkboxId} className="min-h-6">
              {collection.name}
            </FieldLabel>
          </Field>
        );
      })}
    </FieldSet>
  );
}

export default CollectionChecklist;
