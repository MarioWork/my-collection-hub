import { nowIso } from '@mocks/mockStoreUtils';
import { http, HttpResponse } from 'msw/http';
import { delay } from 'msw/utils/delay';
import writeExcelFile from 'write-excel-file/browser';
import { ExportListKindUtil } from '@app-types/utility';
import { MOCK_DELAY } from '@mocks/handlers';
import {
  attachment,
  CSV_CONTENT_TYPE,
  entryCsvHeader,
  toCells,
  toCsv,
  toEntryTree,
  XLSX_CONTENT_TYPE,
  type Cell,
} from './entriesExportMockUtils';
import { readListExport, uniqueLines, type ListExport, type ListRow } from './listExportMockUtils';

const PRICE_DECIMALS = 2;
// Money in a list's summary, written with its cents like the API's CSV (12.50, 0.00).
const PRICE_SUMMARY_KEYS = new Set(['totalSpent']);

function toSummaryCells(summary: ListRow['summary']): Cell[] {
  return Object.entries(summary).map(([key, value]) => {
    const isPrice = PRICE_SUMMARY_KEYS.has(key) && typeof value === 'number';

    return isPrice ? value.toFixed(PRICE_DECIMALS) : value;
  });
}

function toListCsv(listExport: ListExport): string {
  if (!listExport.includeEntries) {
    return toCsv(
      listExport.columns,
      listExport.rows.map((row) => toSummaryCells(row.summary)),
    );
  }

  const header = entryCsvHeader(listExport.section);

  return toCsv(
    header,
    uniqueLines(listExport).map((line) => toCells(line, header)),
  );
}

function toJson(kind: ExportListKindUtil, listExport: ListExport) {
  const rows = listExport.rows.map((row) => {
    if (!listExport.includeEntries) return row.summary;

    return { ...row.summary, entries: toEntryTree(listExport.linesOf(row)) };
  });

  return { exportedAt: nowIso(), section: listExport.section, kind, includesEntries: listExport.includeEntries, rows };
}

async function toSpreadsheet(listExport: ListExport): Promise<Blob> {
  const bold = (title: string) => ({ value: title, fontWeight: 'bold' as const });
  const listSheet = {
    sheet: 'List',
    data: [listExport.columns.map(bold), ...listExport.rows.map((row) => Object.values(row.summary))],
  };
  const header = entryCsvHeader(listExport.section);
  const entriesSheet = {
    sheet: 'Entries',
    data: [header.map(bold), ...uniqueLines(listExport).map((line) => toCells(line, header))],
  };

  return writeExcelFile(listExport.includeEntries ? [listSheet, entriesSheet] : [listSheet]).toBlob();
}

// GET /export/<list>.{csv,json,xlsx}?section=: one handler per list and format, like the API's routes.
export default (baseUrl: string) =>
  Object.values(ExportListKindUtil).flatMap((kind) => [
    http.get(`${baseUrl}/export/${kind}.csv`, async ({ request }) => {
      await delay(MOCK_DELAY);

      const listExport = readListExport(kind, request.url);

      if (listExport instanceof Response) return listExport;

      return new HttpResponse(toListCsv(listExport), {
        headers: { 'content-type': CSV_CONTENT_TYPE, 'content-disposition': attachment(`${listExport.fileBase}.csv`) },
      });
    }),
    http.get(`${baseUrl}/export/${kind}.json`, async ({ request }) => {
      await delay(MOCK_DELAY);

      const listExport = readListExport(kind, request.url);

      if (listExport instanceof Response) return listExport;

      return HttpResponse.json(toJson(kind, listExport), {
        headers: { 'content-disposition': attachment(`${listExport.fileBase}.json`) },
      });
    }),
    http.get(`${baseUrl}/export/${kind}.xlsx`, async ({ request }) => {
      await delay(MOCK_DELAY);

      const listExport = readListExport(kind, request.url);

      if (listExport instanceof Response) return listExport;

      return new HttpResponse(await toSpreadsheet(listExport), {
        headers: {
          'content-type': XLSX_CONTENT_TYPE,
          'content-disposition': attachment(`${listExport.fileBase}.xlsx`),
        },
      });
    }),
  ]);
