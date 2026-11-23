import { MoreHorizontal } from 'lucide-react';
import type { CollectionItemApiModel } from '@app-types/models';
import IconButton from '@components/IconButton';
import { DropdownMenu, DropdownMenuTrigger } from '@components/ui/dropdown-menu';
import { DISABLED_REASONS } from '@utils/disabledReasonUtils';
import { useItemsListContext } from '../hooks/useItemsListContext';
import ItemRowMenuContent from './ItemRowMenuContent';

type Props = {
  item: CollectionItemApiModel;
  // Over a grid card's image: a filled, smaller trigger so it stays visible on any picture.
  isOnImage?: boolean;
};

// Edit (sheet), move (submenu of the other collections), remove (undo toast, no dialog).
function ItemRowMenu({ item, isOnImage = false }: Props) {
  const { busyItemId } = useItemsListContext();
  const isBusy = busyItemId === item.id;

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={
          <IconButton
            aria-label={`Actions for ${item.entry.name}`}
            variant={isOnImage ? 'secondary' : 'ghost'}
            size={isOnImage ? 'sm' : 'md'}
            disabled={isBusy}
            disabledReason={DISABLED_REASONS.WORKING}
          />
        }
      >
        <MoreHorizontal aria-hidden="true" />
      </DropdownMenuTrigger>
      <ItemRowMenuContent item={item} />
    </DropdownMenu>
  );
}

export default ItemRowMenu;
