import { MoreHorizontal } from 'lucide-react';
import { useState } from 'react';
import { useFetcher } from 'react-router';
import type { CollectionApiModel } from '@app-types/models';
import { HttpVerbsUtil, type JSONResponseUtil, CollectionLayoutUtil } from '@app-types/utility';
import CollectionSummaryCard from '@components/CollectionSummaryCard';
import ConfirmDialog from '@components/ConfirmDialog';
import IconButton from '@components/IconButton';
import { DropdownMenu, DropdownMenuTrigger } from '@components/ui/dropdown-menu';
import { useActionToast } from '@hooks/useActionToast';
import { createFormData } from '@utils/formDataUtils';
import { isLastCopyFailure, lastCopyEntryCount, lastCopyEntryNames } from '@utils/lastCopyUtils';
import CollectionMenu from './CollectionMenu';
import CollectionTableRow from './CollectionTableRow';
import { useSection } from '@hooks/useSection';
import { useSectionPaths } from '@hooks/useSectionPaths';
import { SECTION_ENTRY_LABELS, SECTION_ENTRY_NOUNS } from '@utils/sectionUtils';

type Props = {
  collection: CollectionApiModel;
  layout: CollectionLayoutUtil;
};

const NO_NOTES = 'No notes';

// One collection, as a card or a table row (same actions either way): name, default badge, counts, total and the ⋯
// menu (edit, make default, export, delete); the whole card links to the collection's items. Deleting a collection
// that holds the only copy of some entries asks again: they would be left with no copy, so they go too.
function CollectionCard({ collection, layout }: Props) {
  const sectionPaths = useSectionPaths();
  const section = useSection();
  const entriesWord = SECTION_ENTRY_LABELS[section].toLowerCase();
  const fetcher = useFetcher<JSONResponseUtil>();
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [lastSettled, setLastSettled] = useState<JSONResponseUtil | undefined>(undefined);
  const [strandedCount, setStrandedCount] = useState<number | undefined>(undefined);
  const [strandedNames, setStrandedNames] = useState<string | undefined>(undefined);
  const id = String(collection.id);
  const isBusy = fetcher.state !== 'idle';
  const strandedWords = strandedCount === 1 ? `1 ${SECTION_ENTRY_NOUNS[section]}` : `${strandedCount} ${entriesWord}`;

  // A delete refused because the collection holds some entries' last copy: how many, until the second confirm
  // closes. Derived during render, keyed on the settled answer.
  if (fetcher.state === 'idle' && fetcher.data !== lastSettled) {
    setLastSettled(fetcher.data);
    if (isLastCopyFailure(fetcher.data)) {
      setStrandedCount(lastCopyEntryCount(fetcher.data));
      setStrandedNames(lastCopyEntryNames(fetcher.data));
    }
  }

  const makeDefault = () =>
    void fetcher.submit(null, { method: HttpVerbsUtil.POST, action: sectionPaths.collections.setDefault(id) });
  const remove = (isForced: boolean) =>
    void fetcher.submit(createFormData({ force: isForced }), {
      method: HttpVerbsUtil.DELETE,
      action: sectionPaths.collections.delete(id),
    });

  const menu = (
    <DropdownMenu>
      <DropdownMenuTrigger render={<IconButton aria-label={`Actions for ${collection.name}`} variant="ghost" />}>
        <MoreHorizontal aria-hidden="true" />
      </DropdownMenuTrigger>
      <CollectionMenu
        collection={collection}
        isBusy={isBusy}
        onMakeDefault={makeDefault}
        onDelete={() => setIsDeleteOpen(true)}
      />
    </DropdownMenu>
  );

  useActionToast(fetcher, {
    successMessage: () =>
      fetcher.formMethod === HttpVerbsUtil.DELETE
        ? `Deleted ${collection.name}`
        : `${collection.name} is now the default`,
  });

  const confirmDelete = (
    <>
      <ConfirmDialog
        isOpen={isDeleteOpen}
        title={`Delete ${collection.name}?`}
        description={`Its items are removed. ${SECTION_ENTRY_LABELS[section]} with a copy in another collection stay.`}
        confirmLabel="Delete"
        isDestructive
        isPending={isBusy}
        onConfirm={() => {
          setIsDeleteOpen(false);
          remove(false);
        }}
        onClose={() => setIsDeleteOpen(false)}
      />
      <ConfirmDialog
        isOpen={strandedCount !== undefined}
        title={`Delete ${strandedWords} too?`}
        description={`${collection.name} holds the last copy of ${strandedNames ?? strandedWords}. Deleting it deletes them and their images as well. This cannot be undone.`}
        confirmLabel="Delete all"
        isDestructive
        isPending={isBusy}
        onConfirm={() => {
          setStrandedCount(undefined);
          remove(true);
        }}
        onClose={() => setStrandedCount(undefined)}
      />
    </>
  );

  // A table row has no list item around it; the dialogs render in a portal, so they can sit beside the row.
  if (layout === CollectionLayoutUtil.LIST) {
    return (
      <>
        <CollectionTableRow collection={collection} menu={menu} />
        {confirmDelete}
      </>
    );
  }

  return (
    <li>
      <CollectionSummaryCard collection={collection} description={collection.notes ?? NO_NOTES} menu={menu} />
      {confirmDelete}
    </li>
  );
}

export default CollectionCard;
