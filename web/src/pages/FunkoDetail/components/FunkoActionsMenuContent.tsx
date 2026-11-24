import { Download, ListChecks } from 'lucide-react';
import { use } from 'react';
import type { CollectionApiModel, FunkoDetailApiModel } from '@app-types/models';
import { ExportScopeUtil, SectionUtil } from '@app-types/utility';
import DisabledReason from '@components/DisabledReason';
import ExportFormatItems from '@components/ExportFormatItems';
import {
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
} from '@components/ui/dropdown-menu';
import exportService from '@services/exportService/exportService';
import { DISABLED_REASONS, reasonWhen } from '@utils/disabledReasonUtils';
import { FunkoListsContext } from '../FunkoListsContext';
import FunkoDeleteMenuGroup from './FunkoDeleteMenuGroup';
import FunkoEditMenuItem from './FunkoEditMenuItem';

type Props = {
  funko: FunkoDetailApiModel;
  collections: CollectionApiModel[];
  onDelete: () => void;
};

type ListsSubmenuProps = Pick<Props, 'collections'>;

// Every collection as a checkbox: ticked while the funko is in it, a tap adds or removes it.
// Unticking its only list asks the page to delete the funko instead; the memberships come from the page
// (FunkoListsContext).
function ListsSubmenu({ collections }: ListsSubmenuProps) {
  const memberships = use(FunkoListsContext);

  if (!memberships) return null;

  const { memberIds, isBusy, toggle } = memberships;
  const reason = reasonWhen(isBusy, DISABLED_REASONS.WORKING);

  return (
    <DropdownMenuSub>
      <DropdownMenuSubTrigger>
        <ListChecks aria-hidden="true" />
        Lists
      </DropdownMenuSubTrigger>
      <DropdownMenuSubContent>
        {collections.map((collection) => (
          <DisabledReason key={collection.id} reason={reason} mode="wrapper" wrapperClassName="block">
            <DropdownMenuCheckboxItem
              checked={memberIds.has(collection.id)}
              disabled={reason !== undefined}
              onCheckedChange={() => toggle(collection)}
            >
              {collection.name}
            </DropdownMenuCheckboxItem>
          </DisabledReason>
        ))}
      </DropdownMenuSubContent>
    </DropdownMenuSub>
  );
}

type ExportSubmenuProps = Pick<Props, 'funko'>;

// Export → this funko as a spreadsheet (its images embedded), CSV or JSON (links to its images).
function ExportSubmenu({ funko }: ExportSubmenuProps) {
  return (
    <DropdownMenuSub>
      <DropdownMenuSubTrigger>
        <Download aria-hidden="true" />
        Export
      </DropdownMenuSubTrigger>
      <DropdownMenuSubContent className="w-64">
        <ExportFormatItems
          hrefFor={(format) =>
            exportService.getEntriesExportUrl(format, SectionUtil.FUNKO, ExportScopeUtil.ENTRY, funko.id)
          }
        />
      </DropdownMenuSubContent>
    </DropdownMenuSub>
  );
}

// The open ⋯ menu: Edit, Lists (every collection), Export, then Delete on its own.
function FunkoActionsMenuContent({ funko, collections, onDelete }: Props) {
  return (
    <DropdownMenuContent align="end">
      <DropdownMenuGroup>
        <FunkoEditMenuItem funkoId={funko.id} />
        <ListsSubmenu collections={collections} />
        <ExportSubmenu funko={funko} />
      </DropdownMenuGroup>
      <FunkoDeleteMenuGroup onDelete={onDelete} />
    </DropdownMenuContent>
  );
}

export default FunkoActionsMenuContent;
