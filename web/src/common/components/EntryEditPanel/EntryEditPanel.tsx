import type { ComponentProps, FormEvent, ReactNode } from 'react';
import type { ApiError } from '@app-types/models';
import CancelButton from '@components/CancelButton';
import EntryPhotoManager from '@components/EntryPhotoManager';
import FormPanel from '@components/FormPanel';
import InlineAlert from '@components/InlineAlert';
import SubmitButton from '@components/SubmitButton';
import { GENERIC_WRITE_ERROR } from '@utils/errorMessageUtils';

type EditedEntry = ComponentProps<typeof EntryPhotoManager>['entry'];

type Props = {
  entry: EditedEntry;
  // The form's id; the section's fields start their ids with it, and Save in the footer submits it.
  formId: string;
  // The section's own fields, filled in.
  fields: ReactNode;
  failure: ApiError | undefined;
  isSubmitting: boolean;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
  onClose: () => void;
};

type FailureAlertProps = {
  failure: ApiError | undefined;
};

// Why the save failed, under the fields.
function EditFailureAlert({ failure }: FailureAlertProps) {
  if (!failure) return null;

  return (
    <InlineAlert tone="error" className="mt-4">
      {failure.message ?? GENERIC_WRITE_ERROR}
    </InlineAlert>
  );
}

// The Edit panel of a section other than Funko, over the entry's page: its fields and its images. Images change
// right away; Save writes the fields.
function EntryEditPanel({ entry, formId, fields, failure, isSubmitting, onSubmit, onClose }: Props) {
  return (
    <FormPanel
      title={`Edit ${entry.name}`}
      description="Its details and images. Quantity, price and tags are on each collection's item."
      onClose={onClose}
      isWide
      footer={
        <>
          <CancelButton isSubmitting={isSubmitting} onCancel={onClose} />
          <SubmitButton isSubmitting={isSubmitting} form={formId}>
            Save
          </SubmitButton>
        </>
      }
    >
      <div className="flex flex-col gap-6">
        <form id={formId} onSubmit={onSubmit} noValidate>
          {fields}
          <EditFailureAlert failure={failure} />
        </form>
        <EntryPhotoManager entry={entry} />
      </div>
    </FormPanel>
  );
}

export default EntryEditPanel;
