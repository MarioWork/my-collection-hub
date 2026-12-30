import { yupResolver } from '@hookform/resolvers/yup';
import { Save } from 'lucide-react';
import { useState, type ComponentProps, type FormEvent } from 'react';
import type { ApiError, CategoryApiModel, CollectionId, FunkoDetailApiModel } from '@app-types/models';
import { FUNKO_ROUTES_PATHS } from '@application/routes/routesUtils';
import EntryFormError from '@components/EntryFormError';
import FunkoFormFields, {
  funkoFormSchema,
  funkoToFormValues,
  toFunkoPayload,
  type FunkoFormValues,
} from '@components/FunkoFormFields';
import EntryImageManager from '@components/EntryImageManager';
import SubmitButton from '@components/SubmitButton';
import { FieldDescription, FieldLegend, FieldSeparator, FieldSet } from '@components/ui/field';
import { useFormCompat } from '@hooks/useFormCompat';
import { NO_COLLECTION_MESSAGE } from '@utils/entryUtils';
import FunkoCollectionsField from './components/FunkoCollectionsField';
import type { FunkoEditSubmission } from './types';

type Props = {
  funko: FunkoDetailApiModel;
  categories: CategoryApiModel[];
  initialCollectionIds: CollectionId[];
  // The newly picked images, sent by Save.
  pendingImages: ComponentProps<typeof EntryImageManager>['pendingImages'];
  isSubmitting: boolean;
  // The failed save's error; a duplicate (409) names the funko that already exists, linked from it.
  failure: ApiError | undefined;
  onSubmit: (submission: FunkoEditSubmission) => void;
};

const FORM_ID = 'edit-funko';

// A funko's details, the collections it is in, and its images (new ones are added on Save). Quantity,
// price and tags live on each collection's item and are edited there.
function FunkoEditForm({
  funko,
  categories,
  initialCollectionIds,
  pendingImages,
  isSubmitting,
  failure,
  onSubmit,
}: Props) {
  const { control, handleSubmit } = useFormCompat<FunkoFormValues>({
    defaultValues: funkoToFormValues(funko),
    resolver: yupResolver(funkoFormSchema),
  });
  const [collectionIds, setCollectionIds] = useState<CollectionId[]>(initialCollectionIds);
  const [hasTriedSubmit, setHasTriedSubmit] = useState(false);
  const isMissingCollection = collectionIds.length === 0;

  const submit = handleSubmit((values) => {
    if (isMissingCollection) return;

    onSubmit({ funko: toFunkoPayload(values), collectionIds });
  });

  const submitForm = (event: FormEvent<HTMLFormElement>) => {
    setHasTriedSubmit(true);
    void submit(event);
  };

  return (
    <form id={FORM_ID} onSubmit={submitForm} noValidate className="flex flex-col gap-5">
      <FunkoFormFields control={control} categories={categories} idPrefix={FORM_ID} />
      <FieldSeparator />
      <FunkoCollectionsField
        idPrefix={FORM_ID}
        initialCollectionIds={initialCollectionIds}
        collectionIds={collectionIds}
        onChange={setCollectionIds}
        errorMessage={hasTriedSubmit && isMissingCollection ? NO_COLLECTION_MESSAGE : undefined}
      />
      <FieldSeparator />
      <FieldSet className="gap-3">
        <FieldLegend variant="label">Images</FieldLegend>
        <FieldDescription>
          New images are added when you save. Changes to the ones already here apply right away.
        </FieldDescription>
        <EntryImageManager entry={funko} pendingImages={pendingImages} isSaving={isSubmitting} />
      </FieldSet>
      <EntryFormError failure={failure} existingEntryPath={FUNKO_ROUTES_PATHS.detail} />
      <div className="sticky bottom-[calc(var(--bottom-nav-height,0px)+env(safe-area-inset-bottom))] -mx-4 -mb-4 border-t bg-card p-4 lg:static lg:m-0 lg:border-0 lg:p-0">
        <SubmitButton
          isSubmitting={isSubmitting}
          className="w-full lg:w-auto"
          icon={<Save data-icon="inline-start" aria-hidden="true" />}
        >
          Save changes
        </SubmitButton>
      </div>
    </form>
  );
}

export default FunkoEditForm;
