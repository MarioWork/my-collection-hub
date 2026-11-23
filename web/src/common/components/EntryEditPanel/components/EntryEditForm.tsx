import type { FormEvent, ReactNode } from 'react';
import type { ApiError } from '@app-types/models';
import SaveFailureAlert from '@components/SaveFailureAlert';

type Props = {
  formId: string;
  fields: ReactNode;
  failure: ApiError | undefined;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
};

// The section's fields and, under them, why the last save failed. Save in the panel's footer submits it by its id.
function EntryEditForm({ formId, fields, failure, onSubmit }: Props) {
  return (
    <form id={formId} onSubmit={onSubmit} noValidate>
      {fields}
      <SaveFailureAlert failure={failure} className="mt-4" />
    </form>
  );
}

export default EntryEditForm;
