import { Trash2 } from 'lucide-react';
import { DropdownMenuGroup, DropdownMenuItem, DropdownMenuSeparator } from '@components/ui/dropdown-menu';

type Props = {
  onDelete: () => void;
};

// The ⋯ menu's last group: Delete on its own, after a separator.
function FunkoDeleteMenuGroup({ onDelete }: Props) {
  return (
    <>
      <DropdownMenuSeparator />
      <DropdownMenuGroup>
        <DropdownMenuItem variant="destructive" onClick={onDelete}>
          <Trash2 aria-hidden="true" />
          Delete
        </DropdownMenuItem>
      </DropdownMenuGroup>
    </>
  );
}

export default FunkoDeleteMenuGroup;
