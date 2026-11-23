import type { ComponentProps, FormEvent, ReactNode } from 'react';
import type { ApiError } from '@app-types/models';
import CancelButton from '@components/CancelButton';
import EntryPhotoManager from '@components/EntryPhotoManager';
import FormPanel from '@components/FormPanel';
import SaveFailureAlert from '@components/SaveFailureAlert';
import SubmitButton from '@components/SubmitButton';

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
          <SaveFailureAlert failure={failure} className="mt-4" />
        </form>
        <EntryPhotoManager entry={entry} />
      </div>
    </FormPanel>
  );
}

export default EntryEditPanel;
