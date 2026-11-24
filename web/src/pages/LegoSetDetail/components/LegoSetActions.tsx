import { Pencil, Trash2 } from 'lucide-react';
import { SectionUtil } from '@app-types/utility';
import { sectionRoutesPaths } from '@application/routes/routesUtils';
import EntryExportMenu from '@components/EntryExportMenu';
import IconButton from '@components/IconButton';
import LinkButton from '@components/LinkButton';

type Props = {
  legoSetId: number;
  legoSetName: string;
  onDelete: () => void;
};

const LEGO_PATHS = sectionRoutesPaths(SectionUtil.LEGO);

// Edit (its fields and images, over this page), Export (spreadsheet, CSV or JSON) and Delete (a confirm dialog).
function LegoSetActions({ legoSetId, legoSetName, onDelete }: Props) {
  return (
    <>
      <LinkButton
        to={LEGO_PATHS.entries.edit(String(legoSetId))}
        variant="outline"
        size="icon"
        aria-label={`Edit ${legoSetName}`}
      >
        <Pencil aria-hidden="true" />
      </LinkButton>
      <EntryExportMenu section={SectionUtil.LEGO} entryId={legoSetId} entryName={legoSetName} />
      <IconButton aria-label={`Delete ${legoSetName}`} variant="ghost" onClick={onDelete}>
        <Trash2 aria-hidden="true" />
      </IconButton>
    </>
  );
}

export default LegoSetActions;
