import type { FormEvent, ReactNode } from 'react';
import type { ApiError } from '@app-types/models';
import EntryFormError from '@components/EntryFormError';

type Props = {
  formId: string;
  fields: ReactNode;
  failure: ApiError | undefined;
  // The page of the entry a duplicate (409) names, linked from the error as "Open it".
  existingEntryPath: (entryId: string) => string;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
};

// The section's fields and, under them, why the last save failed. Save in the panel's footer submits it by its id.
function EntryEditForm({ formId, fields, failure, existingEntryPath, onSubmit }: Props) {
  return (
    <form id={formId} onSubmit={onSubmit} noValidate>
      {fields}
      <EntryFormError failure={failure} existingEntryPath={existingEntryPath} className="mt-4" />
    </form>
  );
}

export default EntryEditForm;
