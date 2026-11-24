import type { CollectionApiModel, CollectionId } from '@app-types/models';
import {
  Combobox,
  ComboboxChip,
  ComboboxChips,
  ComboboxChipsInput,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxItem,
  ComboboxList,
  ComboboxValue,
  useComboboxAnchor,
} from '@components/ui/combobox';
import InfoHint from '@components/InfoHint';
import { Field, FieldError, FieldLabel } from '@components/ui/field';

type Props = {
  id: string;
  label: string;
  collections: CollectionApiModel[];
  value: CollectionId[];
  onChange: (collectionIds: CollectionId[]) => void;
  // Why the choice is refused ("Pick at least one collection"), shown under the picker and linked to it.
  errorMessage?: string;
};

// Multi-select with chips over the collections: type to filter, Enter to pick, Backspace to drop the last chip. At
// least one is needed: an entry exists only while it has a copy in a collection.
function CollectionPicker({ id, label, collections, value, onChange, errorMessage }: Props) {
  const anchor = useComboboxAnchor();
  const selected = collections.filter((collection) => value.includes(collection.id));
  const errorId = `${id}-error`;
  const hasError = errorMessage !== undefined;

  return (
    <Field data-invalid={hasError}>
      <div className="flex items-center gap-1">
        <FieldLabel htmlFor={id}>{label}</FieldLabel>
        <InfoHint label={`About ${label.toLowerCase()}`}>
          Pick at least one. Each collection gets its own copy.
        </InfoHint>
      </div>
      <Combobox
        multiple
        autoHighlight
        items={collections}
        value={selected}
        onValueChange={(next) => onChange(next.map((collection) => collection.id))}
        itemToStringLabel={(collection) => collection.name}
        isItemEqualToValue={(collection, other) => collection.id === other.id}
      >
        <ComboboxChips ref={anchor} aria-label={label}>
          <ComboboxValue>
            {(chosen: CollectionApiModel[]) => (
              <>
                {chosen.map((collection) => (
                  <ComboboxChip
                    key={collection.id}
                    aria-description="Press Backspace to remove"
                    removeLabel={`Remove ${collection.name}`}
                  >
                    {collection.name}
                  </ComboboxChip>
                ))}
                <ComboboxChipsInput
                  id={id}
                  placeholder={chosen.length === 0 ? 'Pick collections…' : ''}
                  aria-invalid={hasError}
                  aria-describedby={hasError ? errorId : undefined}
                />
              </>
            )}
          </ComboboxValue>
        </ComboboxChips>
        <ComboboxContent anchor={anchor}>
          <ComboboxEmpty>No collection with that name.</ComboboxEmpty>
          <ComboboxList>
            {(collection: CollectionApiModel) => (
              <ComboboxItem key={collection.id} value={collection}>
                {collection.name}
              </ComboboxItem>
            )}
          </ComboboxList>
        </ComboboxContent>
      </Combobox>
      {hasError ? <FieldError id={errorId}>{errorMessage}</FieldError> : null}
    </Field>
  );
}

export default CollectionPicker;
