import type { CollectionApiModel, CollectionId } from '@app-types/models';
import { Checkbox } from '@components/ui/checkbox';
import { Field, FieldError, FieldLabel, FieldLegend, FieldSet } from '@components/ui/field';

type Props = {
  collections: CollectionApiModel[];
  checkedIds: CollectionId[];
  onChange: (checkedIds: CollectionId[]) => void;
  // Starts each checkbox's id, unique on the page.
  idPrefix: string;
  // Why the choice is refused ("Pick at least one collection"), shown under the boxes and linked to each of them.
  errorMessage?: string;
};

// Which of the section's collections a new entry goes in, one checkbox each (the default one starts ticked): every
// section's Add page but Funko's. At least one is needed: an entry exists only while it has a copy in a collection.
function CollectionChecklist({ collections, checkedIds, onChange, idPrefix, errorMessage }: Props) {
  const errorId = `${idPrefix}-error`;
  const hasError = errorMessage !== undefined;
  const describedBy = hasError ? errorId : undefined;

  const toggle = (collectionId: CollectionId, isChecked: boolean) => {
    const others = checkedIds.filter((id) => id !== collectionId);

    onChange(isChecked ? [...others, collectionId] : others);
  };

  return (
    <FieldSet aria-describedby={describedBy}>
      <FieldLegend>Add to collections</FieldLegend>
      {collections.map((collection) => {
        const checkboxId = `${idPrefix}-${collection.id}`;

        return (
          <Field key={collection.id} orientation="horizontal" data-invalid={hasError}>
            <Checkbox
              id={checkboxId}
              checked={checkedIds.includes(collection.id)}
              aria-invalid={hasError}
              aria-describedby={describedBy}
              onCheckedChange={(value) => toggle(collection.id, value === true)}
            />
            {/* The label is part of the pointer target, at least 24 px tall (WCAG 2.2 target size). */}
            <FieldLabel htmlFor={checkboxId} className="min-h-6">
              {collection.name}
            </FieldLabel>
          </Field>
        );
      })}
      {hasError ? <FieldError id={errorId}>{errorMessage}</FieldError> : null}
    </FieldSet>
  );
}

export default CollectionChecklist;
