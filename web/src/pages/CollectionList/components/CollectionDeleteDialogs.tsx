import type { CollectionApiModel } from '@app-types/models';
import ConfirmDialog from '@components/ConfirmDialog';
import { useSection } from '@hooks/useSection';
import { SECTION_ENTRY_LABELS, SECTION_ENTRY_NOUNS } from '@utils/sectionUtils';
import type { CollectionDeletion } from '../hooks/useCollectionDelete';

type Props = {
  collection: CollectionApiModel;
  deletion: CollectionDeletion;
};

// The two confirms of a collection delete (useCollectionDelete): Delete, then, for entries whose last copy it holds,
// "Delete them too?" naming them. The open one shows why a delete failed.
function CollectionDeleteDialogs({ collection, deletion }: Props) {
  const section = useSection();
  const { isConfirmOpen, stranded, failureMessage, isPending, remove, closeAll } = deletion;
  const strandedWords =
    stranded?.count === 1
      ? `1 ${SECTION_ENTRY_NOUNS[section]}`
      : `${stranded?.count} ${SECTION_ENTRY_LABELS[section].toLowerCase()}`;

  return (
    <>
      <ConfirmDialog
        isOpen={isConfirmOpen}
        title={`Delete ${collection.name}?`}
        description={`Its items are removed. ${SECTION_ENTRY_LABELS[section]} with a copy in another collection stay.`}
        errorMessage={isConfirmOpen ? failureMessage : undefined}
        confirmLabel="Delete"
        isDestructive
        isPending={isPending}
        onConfirm={() => remove(false)}
        onClose={closeAll}
      />
      <ConfirmDialog
        isOpen={stranded !== undefined}
        title={`Delete ${strandedWords} too?`}
        description={`${collection.name} holds the last copy of ${stranded?.names ?? strandedWords}. Deleting it deletes them and their images as well. This cannot be undone.`}
        errorMessage={stranded ? failureMessage : undefined}
        confirmLabel="Delete all"
        isDestructive
        isPending={isPending}
        onConfirm={() => remove(true)}
        onClose={closeAll}
      />
    </>
  );
}

export default CollectionDeleteDialogs;
