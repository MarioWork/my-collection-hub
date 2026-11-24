import { useState } from 'react';

// Why the entry's delete dialog is open: Delete from its ⋯ menu, or taking away its last copy.
type OpenReason = 'delete' | 'lastCopy';

// An entry page's one delete dialog. It opens from Delete, and also when a toggle, the Lists menu or a collection
// row would take away the entry's last copy: an entry exists only while it is in a collection, so that becomes
// "delete it?" instead.
export function useEntryDeleteDialog() {
  const [openReason, setOpenReason] = useState<OpenReason | null>(null);

  return {
    isOpen: openReason !== null,
    isLastCopy: openReason === 'lastCopy',
    openDelete: () => setOpenReason('delete'),
    openLastCopy: () => setOpenReason('lastCopy'),
    close: () => setOpenReason(null),
  };
}
