import axios from 'axios';
import type { ExportFormatUtil, ExportListKindUtil, ExportScopeUtil, SectionUtil } from '@app-types/utility';

const BASE_EXPORT_URL = '/export';
const ITEMS_CSV_SEGMENT = 'items.csv';
const ENTRIES_FILE_NAME = 'entries';
export const SECTION_PARAM = 'section';
export const INCLUDE_ENTRIES_PARAM = 'includeEntries';
const IMAGES_FILE_NAME = 'images';

function exportUrl(segment: string): string {
  return `${axios.defaults.baseURL ?? ''}${BASE_EXPORT_URL}/${segment}`;
}

// Plain downloads: the browser follows these links; no axios call is involved.
export default {
  getExportJsonUrl: (): string => `${axios.defaults.baseURL ?? ''}${BASE_EXPORT_URL}`,
  // One line per item of every section.
  getExportCsvUrl: (): string => exportUrl(ITEMS_CSV_SEGMENT),
  // The entries of one category, series, maker, collection, tag... of a section, or one entry, as a spreadsheet,
  // CSV or JSON file.
  getEntriesExportUrl: (format: ExportFormatUtil, section: SectionUtil, scope: ExportScopeUtil, id: number): string => {
    const params = new URLSearchParams({ [SECTION_PARAM]: section, [scope]: String(id) });

    return `${exportUrl(`${ENTRIES_FILE_NAME}.${format}`)}?${params.toString()}`;
  },
  // A section's whole list (every category, series, maker... collection or tag), with or without each one's entries.
  getListExportUrl: (
    format: ExportFormatUtil,
    section: SectionUtil,
    kind: ExportListKindUtil,
    includeEntries: boolean,
  ): string => {
    const params = new URLSearchParams({ [SECTION_PARAM]: section, [INCLUDE_ENTRIES_PARAM]: String(includeEntries) });

    return `${exportUrl(`${kind}.${format}`)}?${params.toString()}`;
  },
  // Every stored image: what it is and links to it, not the files.
  getImagesExportUrl: (format: ExportFormatUtil): string => exportUrl(`${IMAGES_FILE_NAME}.${format}`),
};
