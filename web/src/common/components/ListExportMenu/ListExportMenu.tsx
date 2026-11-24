import { useState } from 'react';
import type { ExportListKindUtil } from '@app-types/utility';
import ExportMenu from '@components/ExportMenu';
import { useSection } from '@hooks/useSection';
import MenuSwitchItem from './components/MenuSwitchItem';
import exportService from '@services/exportService/exportService';

type Props = {
  kind: ExportListKindUtil;
  // "categories", "tags": names the button ("Export all categories").
  noun: string;
  // Set when the list is empty: the button stays, disabled, and says why.
  disabledReason?: string;
};

// The page header's Export for one of the section's whole lists, with a switch to bring each row's entries along
// (folded under it in the spreadsheet, the CSV's lines, or nested in the JSON).
function ListExportMenu({ kind, noun, disabledReason }: Props) {
  const section = useSection();
  const [isIncludingEntries, setIsIncludingEntries] = useState(false);

  return (
    <ExportMenu
      label={`Export all ${noun}`}
      variant="outline"
      disabledReason={disabledReason}
      hrefFor={(format) => exportService.getListExportUrl(format, section, kind, isIncludingEntries)}
      options={
        <MenuSwitchItem label="Include their entries" isOn={isIncludingEntries} onChange={setIsIncludingEntries} />
      }
    />
  );
}

export default ListExportMenu;
