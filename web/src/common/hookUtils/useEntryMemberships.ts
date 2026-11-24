import { useFetcher } from 'react-router';
import type { CollectionApiModel, CollectionItemApiModel, EntryId } from '@app-types/models';
import { HttpVerbsUtil, type JSONResponseUtil } from '@app-types/utility';
import { useActionToast } from '@hooks/useActionToast';
import { useLastCopyRefusal } from '@hooks/useLastCopyRefusal';
import { useSectionPaths } from '@hooks/useSectionPaths';
import { createFormData } from '@utils/formDataUtils';

type Options = {
  entryId: EntryId;
  items: CollectionItemApiModel[];
  // Taking the entry out of its only collection would leave it with no copy: the page asks to delete it instead.
  onLastCopy: () => void;
};

const COLLECTION_ID_FIELD = 'collectionId';

// The saved memberships with the change in flight already applied, so a toggle flips the moment it is pressed. If
// the write fails, the fetcher drops its form data and the saved set shows again.
function optimisticMemberIds(savedIds: Set<number>, pendingFormData: FormData | undefined, method: string | undefined) {
  const pendingId = pendingFormData?.get(COLLECTION_ID_FIELD);

  if (!pendingId) return savedIds;

  const memberIds = new Set(savedIds);
  const collectionId = Number(pendingId);

  if (method === HttpVerbsUtil.DELETE) {
    memberIds.delete(collectionId);

    return memberIds;
  }

  memberIds.add(collectionId);

  return memberIds;
}

// Which collections the entry (of the open section) is in, and one write that adds it to or removes it from one: the Owned / Wishlist
// toggles and the Lists menu both use it. Each caller owns its fetcher, so each shows its own busy state. The
// membership shows as changed at once (optimistic), not after the server answers.
export function useEntryMemberships({ entryId, items, onLastCopy }: Options) {
  const fetcher = useFetcher<JSONResponseUtil>();
  const { entries } = useSectionPaths();
  const membershipPath = entries.membership(String(entryId));
  const savedIds = new Set(items.map((item) => item.collection.id));
  const memberIds = optimisticMemberIds(savedIds, fetcher.formData, fetcher.formMethod);

  const toggle = (collection: CollectionApiModel) => {
    const isMember = memberIds.has(collection.id);
    const isLastCopy = isMember && memberIds.size === 1;

    if (isLastCopy) {
      onLastCopy();

      return;
    }

    void fetcher.submit(createFormData({ [COLLECTION_ID_FIELD]: collection.id }), {
      method: isMember ? HttpVerbsUtil.DELETE : HttpVerbsUtil.POST,
      action: membershipPath,
    });
  };

  // A stale page can still hear the API refuse the last copy: the caller asks the same question then.
  const { isLastCopyRefused, dismissLastCopyRefusal } = useLastCopyRefusal(fetcher);

  useActionToast(fetcher, {
    successMessage: () =>
      fetcher.formMethod === HttpVerbsUtil.DELETE ? 'Removed from the collection' : 'Added to the collection',
  });

  return { memberIds, isBusy: fetcher.state !== 'idle', toggle, isLastCopyRefused, dismissLastCopyRefusal };
}

// What the hook hands back: the memberships, the one write, and a last-copy refusal from the API.
export type EntryMembershipsState = ReturnType<typeof useEntryMemberships>;
