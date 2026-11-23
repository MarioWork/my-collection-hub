import type { CollectionApiModel, CollectionId } from '@app-types/models';
import { Checkbox } from '@components/ui/checkbox';
import { Field, FieldLabel, FieldLegend, FieldSet } from '@components/ui/field';

type Props = {
  collections: CollectionApiModel[];
  checkedIds: CollectionId[];
  onChange: (checkedIds: CollectionId[]) => void;
  // Starts each checkbox's id, unique on the page.
  idPrefix: string;
};

// Which of the section's collections a new entry goes in, one checkbox each (the default one starts ticked): every
// section's Add page but Funko's.
function CollectionChecklist({ collections, checkedIds, onChange, idPrefix }: Props) {
  const toggle = (collectionId: CollectionId, isChecked: boolean) => {
    const others = checkedIds.filter((id) => id !== collectionId);

    onChange(isChecked ? [...others, collectionId] : others);
  };

  return (
    <FieldSet>
      <FieldLegend>Add to collections</FieldLegend>
      {collections.map((collection) => {
        const checkboxId = `${idPrefix}-${collection.id}`;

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
