import { MoreHorizontal } from 'lucide-react';
import { useFetcher } from 'react-router';
import type { CollectionApiModel } from '@app-types/models';
import { HttpVerbsUtil, type JSONResponseUtil, CollectionLayoutUtil } from '@app-types/utility';
import CollectionSummaryCard from '@components/CollectionSummaryCard';
import IconButton from '@components/IconButton';
import { DropdownMenu, DropdownMenuTrigger } from '@components/ui/dropdown-menu';
import { useActionToast } from '@hooks/useActionToast';
import { useCollectionDelete } from '../hooks/useCollectionDelete';
import CollectionDeleteDialogs from './CollectionDeleteDialogs';
import CollectionMenu from './CollectionMenu';
import CollectionTableRow from './CollectionTableRow';
import { useSectionPaths } from '@hooks/useSectionPaths';

type Props = {
  collection: CollectionApiModel;
  layout: CollectionLayoutUtil;
};

const NO_NOTES = 'No notes';

// One collection, as a card or a table row (same actions either way): name, default badge, counts, total and the ⋯
// menu (edit, make default, export, delete); the whole card links to the collection's items. Deleting it is its own
// flow (useCollectionDelete, CollectionDeleteDialogs).
function CollectionCard({ collection, layout }: Props) {
  const sectionPaths = useSectionPaths();
  const fetcher = useFetcher<JSONResponseUtil>();
  const deletion = useCollectionDelete(collection);
  const id = String(collection.id);
  const isBusy = fetcher.state !== 'idle' || deletion.isPending;

  const makeDefault = () =>
    void fetcher.submit(null, { method: HttpVerbsUtil.POST, action: sectionPaths.collections.setDefault(id) });

  const menu = (
    <DropdownMenu>
      <DropdownMenuTrigger render={<IconButton aria-label={`Actions for ${collection.name}`} variant="ghost" />}>
        <MoreHorizontal aria-hidden="true" />
      </DropdownMenuTrigger>
      <CollectionMenu
        collection={collection}
        isBusy={isBusy}
        onMakeDefault={makeDefault}
        onDelete={deletion.openConfirm}
      />
    </DropdownMenu>
  );

  useActionToast(fetcher, { successMessage: `${collection.name} is now the default` });

  const confirmDelete = <CollectionDeleteDialogs collection={collection} deletion={deletion} />;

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
