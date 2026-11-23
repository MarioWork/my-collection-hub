import type { ExportFunkosScopeUtil } from '@app-types/utility';
import ExportMenu from '@components/ExportMenu';
import exportService from '@services/exportService/exportService';
import type { ManageRow } from '../types';

type Props = {
  row: ManageRow;
  exportScope: ExportFunkosScopeUtil;
};

// The row's Export menu: the funkos it holds, in every format.
function RowExportMenu({ row, exportScope }: Props) {
  return (
    <ExportMenu
      label={`Export ${row.name}`}
      hrefFor={(format) => exportService.getFunkosExportUrl(format, exportScope, row.id)}
      disabledReason={row.exportDisabledReason}
    />
  );
}

export default RowExportMenu;
