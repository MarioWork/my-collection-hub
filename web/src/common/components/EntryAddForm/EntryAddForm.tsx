import { useState, type FormEvent, type ReactNode } from 'react';
import type { ApiError, CollectionApiModel, CollectionId } from '@app-types/models';
import SaveFailureAlert from '@components/SaveFailureAlert';
import CollectionChecklist from '@components/CollectionChecklist';
import SubmitButton from '@components/SubmitButton';
import { NO_COLLECTION_MESSAGE } from '@utils/entryUtils';

type Props = {
  // The form's id; the section's fields and the collection checkboxes start their ids with it.
  formId: string;
  // The form's accessible name (a form landmark needs one): "New statue".
  label: string;
  // The section's own fields.
  fields: ReactNode;
  collections: CollectionApiModel[];
  checkedCollectionIds: CollectionId[];
  onCollectionsChange: (checkedIds: CollectionId[]) => void;
  failure: ApiError | undefined;
  existingEntryPath: (entryId: string) => string;
  isSubmitting: boolean;
  submitLabel: string;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
};

// The Add form of a section other than Funko: its fields, which collections the entry goes in (at least one, said
// under the boxes once Save was pressed with none), why a save failed (with a link to the entry it names) and Save.
function EntryAddForm({
  formId,
  label,
  fields,
  collections,
  checkedCollectionIds,
  onCollectionsChange,
  failure,
  existingEntryPath,
  isSubmitting,
  submitLabel,
  onSubmit,
}: Props) {
  const [hasTriedSubmit, setHasTriedSubmit] = useState(false);
  const isMissingCollection = hasTriedSubmit && checkedCollectionIds.length === 0;

  const submit = (event: FormEvent<HTMLFormElement>) => {
    setHasTriedSubmit(true);
    onSubmit(event);
  };

  return (
    <form
      id={formId}
      aria-label={label}
      onSubmit={submit}
      noValidate
      className="flex flex-col gap-6 rounded-xl border bg-card p-4"
    >
      {fields}
      <CollectionChecklist
        collections={collections}
        checkedIds={checkedCollectionIds}
        onChange={onCollectionsChange}
        idPrefix={`${formId}-collection`}
        errorMessage={isMissingCollection ? NO_COLLECTION_MESSAGE : undefined}
      />
      <SaveFailureAlert failure={failure} existingEntryPath={existingEntryPath} />
      <SubmitButton isSubmitting={isSubmitting} className="self-end">
        {submitLabel}
      </SubmitButton>
    </form>
  );
}

export default EntryAddForm;
