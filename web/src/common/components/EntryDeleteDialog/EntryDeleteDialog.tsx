import { useFetcher } from 'react-router';
import type { EntryId } from '@app-types/models';
import { HttpVerbsUtil, type JSONResponseUtil } from '@app-types/utility';
import ConfirmDialog from '@components/ConfirmDialog';
import { useActionToast } from '@hooks/useActionToast';
import { useSectionPaths } from '@hooks/useSectionPaths';
import { GENERIC_WRITE_ERROR } from '@utils/errorMessageUtils';
import { createFormData } from '@utils/formDataUtils';

// Any section's entry: it posts to the open section's delete action.
type DeletedEntry = { id: EntryId; name: string };

type Props = {
  entry: DeletedEntry;
  isOpen: boolean;
  // Opened because a removal would take away the entry's last copy, not from Delete: says so first.
  isLastCopy?: boolean;
  // Stays on the page once deleted (a collection's page) instead of leaving for the section's list.
  isStaying?: boolean;
  onClose: () => void;
};

// Deleting is not undoable (images go too), so it confirms. Every entry is in a collection, so the delete always
// takes it out of them too (force). From a removal of its last copy it reads "This is the last copy of <name>.
// Delete <name> and its images?"; Cancel keeps the copy.
function EntryDeleteDialog({ entry, isOpen, isLastCopy = false, isStaying = false, onClose }: Props) {
  const { entries } = useSectionPaths();
  const fetcher = useFetcher<JSONResponseUtil>();
  const hasFailed = fetcher.data?.success === false;
  const title = isLastCopy ? `This is the last copy of ${entry.name}` : `Delete ${entry.name}?`;
  const description = isLastCopy
    ? `Delete ${entry.name} and its images? This cannot be undone.`
    : 'It leaves every collection, and its images are deleted too. This cannot be undone.';

  useActionToast(fetcher, { successMessage: `Deleted ${entry.name}` });

  const confirm = () =>
    void fetcher.submit(createFormData({ force: true, isStaying }), {
      method: HttpVerbsUtil.DELETE,
      action: entries.delete(String(entry.id)),
    });

  return (
    <ConfirmDialog
      isOpen={isOpen}
      title={title}
      description={description}
      errorMessage={hasFailed ? GENERIC_WRITE_ERROR : undefined}
      confirmLabel="Delete"
      isDestructive
      isPending={fetcher.state !== 'idle'}
      onConfirm={confirm}
      onClose={onClose}
    />
  );
}

export default EntryDeleteDialog;
