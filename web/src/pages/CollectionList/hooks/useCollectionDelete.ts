import { useState } from 'react';
import { useFetcher } from 'react-router';
import type { CollectionApiModel } from '@app-types/models';
import { HttpVerbsUtil, type JSONResponseUtil } from '@app-types/utility';
import { useActionToast } from '@hooks/useActionToast';
import { useSectionPaths } from '@hooks/useSectionPaths';
import { GENERIC_WRITE_ERROR } from '@utils/errorMessageUtils';
import { createFormData } from '@utils/formDataUtils';
import { isLastCopyFailure, lastCopyEntryCount, lastCopyEntryNames } from '@utils/lastCopyUtils';

// The entries a refused delete would leave with no copy: how many, and their names when the answer gives them.
export type StrandedEntries = { count: number; names: string | undefined };

// Deleting one collection: the first confirm, then, when it holds some entries' last copy (the API's 409
// LAST_COPY), the second confirm naming them before they go with it (`force`). A dialog stays open while its delete
// runs; any other refusal (a change meanwhile, a built-in collection) comes back as `failureMessage`, the server's
// words, for the open dialog.
export function useCollectionDelete(collection: CollectionApiModel) {
  const sectionPaths = useSectionPaths();
  const fetcher = useFetcher<JSONResponseUtil>();
  const [lastSettled, setLastSettled] = useState<JSONResponseUtil | undefined>(undefined);
  const [isConfirmOpen, setIsConfirmOpen] = useState(false);
  const [stranded, setStranded] = useState<StrandedEntries | undefined>(undefined);
  const [failureMessage, setFailureMessage] = useState<string | undefined>(undefined);

  // What the settled answer means for the dialogs. Derived during render, keyed on the answer.
  if (fetcher.state === 'idle' && fetcher.data !== lastSettled) {
    setLastSettled(fetcher.data);

    const answer = fetcher.data;
    const isRefusedLastCopy = isLastCopyFailure(answer);
    const isFailure = answer?.success === false;

    if (isRefusedLastCopy) {
      setIsConfirmOpen(false);
      setStranded({ count: lastCopyEntryCount(answer), names: lastCopyEntryNames(answer) });
    } else if (isFailure) {
      setFailureMessage(answer.error?.message ?? GENERIC_WRITE_ERROR);
    } else if (answer?.success) {
      setIsConfirmOpen(false);
      setStranded(undefined);
    }
  }

  useActionToast(fetcher, { successMessage: `Deleted ${collection.name}` });

  const remove = (isForced: boolean) => {
    setFailureMessage(undefined);
    void fetcher.submit(createFormData({ force: isForced }), {
      method: HttpVerbsUtil.DELETE,
      action: sectionPaths.collections.delete(String(collection.id)),
    });
  };

  const closeAll = () => {
    setIsConfirmOpen(false);
    setStranded(undefined);
    setFailureMessage(undefined);
  };

  return {
    isConfirmOpen,
    stranded,
    failureMessage,
    isPending: fetcher.state !== 'idle',
    openConfirm: () => setIsConfirmOpen(true),
    remove,
    closeAll,
  };
}

export type CollectionDeletion = ReturnType<typeof useCollectionDelete>;
