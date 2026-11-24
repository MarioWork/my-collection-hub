import { Pencil, Star, Trash2 } from 'lucide-react';
import { Link } from 'react-router';
import type { CollectionApiModel } from '@app-types/models';
import DisabledReason from '@components/DisabledReason';
import {
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuSeparator,
} from '@components/ui/dropdown-menu';
import { isBuiltInCollection } from '@utils/collectionUtils';
import { DISABLED_REASONS, firstReason, reasonWhen } from '@utils/disabledReasonUtils';
import ExportSubmenu from './ExportSubmenu';
import { useSection } from '@hooks/useSection';
import { useSectionPaths } from '@hooks/useSectionPaths';
import { hasListExports } from '@utils/sectionUtils';

type Props = {
  collection: CollectionApiModel;
  isBusy: boolean;
  onMakeDefault: () => void;
  onDelete: () => void;
};

type MenuActionItemProps = {
  isDefault: boolean;
  // Why the item is disabled, or undefined while it can be used.
  reason: string | undefined;
  onClick: () => void;
};

type DeleteItemProps = Omit<MenuActionItemProps, 'isDefault'>;

type EditItemProps = {
  collectionId: string;
};

const IS_DEFAULT_REASON = 'This is already the default collection.';
const DELETE_DEFAULT_REASON = 'The default collection cannot be deleted. Make another one the default first.';
const DELETE_BUILT_IN_REASON = 'Owned and Wishlist are built into every section and cannot be deleted.';

// Edit opens the collection's dialog.
function EditItem({ collectionId }: EditItemProps) {
  const sectionPaths = useSectionPaths();

  return (
    <DropdownMenuItem render={<Link to={sectionPaths.collections.editInList(collectionId)} />}>
      <Pencil aria-hidden="true" />
      Edit
    </DropdownMenuItem>
  );
}

function MakeDefaultItem({ isDefault, reason, onClick }: MenuActionItemProps) {
  return (
    <DisabledReason reason={reason} mode="wrapper" wrapperClassName="block">
      <DropdownMenuItem disabled={reason !== undefined} onClick={onClick}>
        <Star aria-hidden="true" fill={isDefault ? 'currentColor' : 'none'} />
        {isDefault ? 'Default' : 'Make default'}
      </DropdownMenuItem>
    </DisabledReason>
  );
}

function DeleteItem({ reason, onClick }: DeleteItemProps) {
  return (
    <DisabledReason reason={reason} mode="wrapper" wrapperClassName="block">
      <DropdownMenuItem variant="destructive" disabled={reason !== undefined} onClick={onClick}>
        <Trash2 aria-hidden="true" />
        Delete
      </DropdownMenuItem>
    </DisabledReason>
  );
}

// The ⋯ menu of one collection: edit, make default, export (Funko only), delete.
function CollectionMenu({ collection, isBusy, onMakeDefault, onDelete }: Props) {
  const isExportable = hasListExports(useSection());
  const id = String(collection.id);
  // In order: the collection is built in, it is the default, a change is running.
  const busyReason = reasonWhen(isBusy, DISABLED_REASONS.WORKING);
  const makeDefaultReason = firstReason(reasonWhen(collection.isDefault, IS_DEFAULT_REASON), busyReason);
  const deleteReason = firstReason(
    reasonWhen(isBuiltInCollection(collection), DELETE_BUILT_IN_REASON),
    reasonWhen(collection.isDefault, DELETE_DEFAULT_REASON),
    busyReason,
  );

  return (
    <DropdownMenuContent align="end">
      <DropdownMenuGroup>
        <EditItem collectionId={id} />
        <MakeDefaultItem isDefault={collection.isDefault} reason={makeDefaultReason} onClick={onMakeDefault} />
        {isExportable ? <ExportSubmenu collection={collection} /> : null}
      </DropdownMenuGroup>
      <DropdownMenuSeparator />
      <DropdownMenuGroup>
        <DeleteItem reason={deleteReason} onClick={onDelete} />
      </DropdownMenuGroup>
    </DropdownMenuContent>
  );
}

export default CollectionMenu;
