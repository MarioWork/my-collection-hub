import { Pencil, Trash2 } from 'lucide-react';
import { SectionUtil } from '@app-types/utility';
import { sectionRoutesPaths } from '@application/routes/routesUtils';
import EntryExportMenu from '@components/EntryExportMenu';
import IconButton from '@components/IconButton';
import LinkButton from '@components/LinkButton';

type Props = {
  statueId: number;
  statueName: string;
  onDelete: () => void;
};

const STATUES_PATHS = sectionRoutesPaths(SectionUtil.STATUES);

// Edit (its fields and images, over this page), Export (spreadsheet, CSV or JSON) and Delete (a confirm dialog).
function StatueActions({ statueId, statueName, onDelete }: Props) {
  return (
    <>
      <LinkButton
        to={STATUES_PATHS.entries.edit(String(statueId))}
        variant="outline"
        size="icon"
        aria-label={`Edit ${statueName}`}
      >
        <Pencil aria-hidden="true" />
      </LinkButton>
      <EntryExportMenu section={SectionUtil.STATUES} entryId={statueId} entryName={statueName} />
      <IconButton aria-label={`Delete ${statueName}`} variant="ghost" onClick={onDelete}>
        <Trash2 aria-hidden="true" />
      </IconButton>
    </>
  );
}

export default StatueActions;
