import type { ComponentProps, FormEvent, ReactNode } from 'react';
import type { ApiError } from '@app-types/models';
import CancelButton from '@components/CancelButton';
import EntryImageManager from '@components/EntryImageManager';
import FormPanel from '@components/FormPanel';
import SubmitButton from '@components/SubmitButton';
import EntryEditForm from './components/EntryEditForm';

type ImageManagerProps = ComponentProps<typeof EntryImageManager>;

type Props = {
  entry: ImageManagerProps['entry'];
  // The newly picked images, sent by Save.
  pendingImages: ImageManagerProps['pendingImages'];
  // The form's id; the section's fields start their ids with it, and Save in the footer submits it.
  formId: string;
  // The section's own fields, filled in.
  fields: ReactNode;
  failure: ApiError | undefined;
  // The page of the entry a duplicate (409) names: the section's entry page.
  existingEntryPath: (entryId: string) => string;
  isSubmitting: boolean;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
  onClose: () => void;
};

// The Edit panel of a section other than Funko, over the entry's page: its fields and its images. Save writes
// the fields and adds the new images; changes to the images already there apply right away.
function EntryEditPanel({
  entry,
  pendingImages,
  formId,
  fields,
  failure,
  existingEntryPath,
  isSubmitting,
  onSubmit,
  onClose,
}: Props) {
  return (
    <FormPanel
      title={`Edit ${entry.name}`}
      description="Its details and images. New images are added when you save. Quantity, price and tags are on each collection's item."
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
        <EntryEditForm
          formId={formId}
          fields={fields}
          failure={failure}
          existingEntryPath={existingEntryPath}
          onSubmit={onSubmit}
        />
        <EntryImageManager entry={entry} pendingImages={pendingImages} isSaving={isSubmitting} />
      </div>
    </FormPanel>
  );
}

export default EntryEditPanel;
