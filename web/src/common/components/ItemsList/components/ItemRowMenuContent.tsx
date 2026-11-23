import { Pencil, Trash2 } from 'lucide-react';
import { Link } from 'react-router';
import type { CollectionItemApiModel } from '@app-types/models';
import {
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuSeparator,
} from '@components/ui/dropdown-menu';
import { useItemsListContext } from '../hooks/useItemsListContext';
import MoveToSubmenu from './MoveToSubmenu';
import { useSectionPaths } from '@hooks/useSectionPaths';

type Props = {
  item: CollectionItemApiModel;
};

function ItemRowMenuContent({ item }: Props) {
  const sectionPaths = useSectionPaths();

  const { collections, remove } = useItemsListContext();
  const editPath = sectionPaths.collections.editItem(String(item.collection.id), String(item.id));
  const otherCollections = collections.filter((collection) => collection.id !== item.collection.id);

  return (
    <DropdownMenuContent align="end">
      <DropdownMenuGroup>
        <DropdownMenuItem render={<Link viewTransition to={editPath} />}>
          <Pencil aria-hidden="true" />
          Edit
        </DropdownMenuItem>
        {otherCollections.length > 0 ? <MoveToSubmenu item={item} collections={otherCollections} /> : null}
      </DropdownMenuGroup>
      <DropdownMenuSeparator />
      <DropdownMenuGroup>
        <DropdownMenuItem variant="destructive" onClick={() => remove(item)}>
          <Trash2 aria-hidden="true" />
          Remove
        </DropdownMenuItem>
      </DropdownMenuGroup>
    </DropdownMenuContent>
  );
}

export default ItemRowMenuContent;
