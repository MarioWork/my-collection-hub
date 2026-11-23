import { Pencil } from 'lucide-react';
import { Link } from 'react-router';
import type { FunkoId } from '@app-types/models';
import { FUNKO_ROUTES_PATHS } from '@application/routes/routesUtils';
import { DropdownMenuItem } from '@components/ui/dropdown-menu';

type Props = {
  funkoId: FunkoId;
};

// The ⋯ menu's Edit: opens the funko's edit form.
function FunkoEditMenuItem({ funkoId }: Props) {
  return (
    <DropdownMenuItem render={<Link viewTransition to={FUNKO_ROUTES_PATHS.edit(String(funkoId))} />}>
      <Pencil aria-hidden="true" />
      Edit
    </DropdownMenuItem>
  );
}

export default FunkoEditMenuItem;
