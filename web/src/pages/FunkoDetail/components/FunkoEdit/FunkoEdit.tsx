import { useLoaderData } from 'react-router';
import type { FunkoApiModel } from '@app-types/models';
import type { LoaderDataUtil } from '@app-types/utility';
import EntryDeleteDialog from '@components/EntryDeleteDialog';
import FormPanel from '@components/FormPanel';
import { funkoToFormValues, toFunkoPayload } from '@components/FunkoFormFields';
import { useEntryEdit } from '@hooks/useEntryEdit';
import { useLastCopyRefusal } from '@hooks/useLastCopyRefusal';
import { isSamePayload } from '@utils/formDataUtils';
import FunkoEditForm from './components/FunkoEditForm';
import type { FunkoEditSubmission } from './components/FunkoEditForm/types';
import type { loader } from './funkoEditLoader';

// Routed under /funkos/:funkoId/edit: the funko's details, filled in. A dialog on desktop, a page on phones. Save
// writes the details and the collections, adds the new images, then goes back to the funko.
function FunkoEdit() {
  const { funko, categories, items } = useLoaderData<LoaderDataUtil<typeof loader>>();
  const { fetcher, pendingImages, isSubmitting, failure: saveFailure, close, save } = useEntryEdit<FunkoApiModel>();
  // A stale page took away the funko's last copy: the API refused it, and the delete question replaces the error.
  const { isLastCopyRefused, dismissLastCopyRefusal } = useLastCopyRefusal(fetcher);
  const failure = isLastCopyRefused ? undefined : saveFailure;

  const savedCollectionIds = items.map((item) => item.collection.id);

  const submit = ({ funko: details, collectionIds }: FunkoEditSubmission) => {
    const isDetailsUnchanged = isSamePayload(toFunkoPayload(funkoToFormValues(funko)), details);
    const isCollectionsUnchanged = isSamePayload([...savedCollectionIds].sort(), [...collectionIds].sort());

    void save({ funko: details, collectionIds }, { isUnchanged: isDetailsUnchanged && isCollectionsUnchanged });
  };

  return (
    <FormPanel
      title={`Edit ${funko.name}`}
      description="Details, collections and images. Quantity, price and tags are on each collection's item."
      onClose={close}
      isWide
    >
      <FunkoEditForm
        funko={funko}
        categories={categories}
        initialCollectionIds={savedCollectionIds}
        pendingImages={pendingImages}
        isSubmitting={isSubmitting}
        failure={failure}
        onSubmit={submit}
      />
      <EntryDeleteDialog entry={funko} isOpen={isLastCopyRefused} isLastCopy onClose={dismissLastCopyRefusal} />
    </FormPanel>
  );
}

export default FunkoEdit;
