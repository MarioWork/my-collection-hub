import { ExportScopeUtil, type SectionUtil } from '@app-types/utility';
import ExportMenu from '@components/ExportMenu';
import exportService from '@services/exportService/exportService';

type Props = {
  section: SectionUtil;
  entryId: number;
  entryName: string;
};

// One entry's Export on its page: a spreadsheet (its images embedded on a second sheet), CSV or JSON (links to its
// images), with its section's own columns.
function EntryExportMenu({ section, entryId, entryName }: Props) {
  return (
    <ExportMenu
      label={`Export ${entryName}`}
      variant="outline"
      hrefFor={(format) => exportService.getEntriesExportUrl(format, section, ExportScopeUtil.ENTRY, entryId)}
    />
  );
}

export default EntryExportMenu;
