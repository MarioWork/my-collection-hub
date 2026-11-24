import type { ExportScopeUtil } from '@app-types/utility';
import ExportMenu from '@components/ExportMenu';
import { useSection } from '@hooks/useSection';
import exportService from '@services/exportService/exportService';
import type { ManageRow } from '../types';

type Props = {
  row: ManageRow;
  scope: ExportScopeUtil;
};

// The row's Export menu: the section's entries it holds, in every format.
function RowExportMenu({ row, scope }: Props) {
  const section = useSection();

  return (
    <ExportMenu
      label={`Export ${row.name}`}
      hrefFor={(format) => exportService.getEntriesExportUrl(format, section, scope, row.id)}
      disabledReason={row.exportDisabledReason}
    />
  );
}

export default RowExportMenu;
