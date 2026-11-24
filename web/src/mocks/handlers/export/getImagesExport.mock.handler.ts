import { http, HttpResponse } from 'msw/http';
import { delay } from 'msw/utils/delay';
import writeExcelFile from 'write-excel-file/browser';
import { MOCK_DELAY } from '@mocks/handlers';
import { findEntryRow } from '@mocks/mockEntries';
import { mockStore } from '@mocks/mockStore';
import { nowIso } from '@mocks/mockStoreUtils';
import type { MockImageRow } from '@mocks/mockStore.type';
import { MAIN_POSITION } from '@mocks/handlers/image/imageMockUtils';
import {
  attachment,
  CSV_CONTENT_TYPE,
  CSV_LINE_BREAK,
  toCsvLine,
  XLSX_CONTENT_TYPE,
  type Cell,
} from './entriesExportMockUtils';

const FILE_BASE = 'my-collection-hub-images';
const CSV_HEADER = [
  'entry_id',
  'entry_name',
  'entry_number',
  'file_name',
  'is_main',
  'width',
  'height',
  'size_bytes',
  'uploaded_at',
  'url',
  'medium_url',
  'small_url',
];
// The demo's image urls are already full addresses; the file name is the url's last segment.
const LAST_SEGMENT = /[^/]+$/;

// The number is a funko's; any other section's entry has none, like the API.
const NO_NUMBER = '';

function toImageExport(image: MockImageRow) {
  const entry = findEntryRow(image.entryId);
  const funko = mockStore.funkos.find((candidate) => candidate.id === image.entryId);

  return {
    entryId: image.entryId,
    entryName: entry?.name ?? null,
    entryNumber: funko?.number ?? NO_NUMBER,
    fileName: LAST_SEGMENT.exec(image.url)?.[0] ?? image.url,
    isMain: image.position === MAIN_POSITION,
    width: image.width,
    height: image.height,
    sizeBytes: image.sizeBytes,
    uploadedAt: image.createdAt,
    url: image.url,
    mediumUrl: image.mediumUrl,
    smallUrl: image.smallUrl,
  };
}

function toRows(): Cell[][] {
  return mockStore.images.map((image) => Object.values(toImageExport(image)));
}

// GET /export/images.{csv,json,xlsx}: every image's details and links, like the API.
export default (baseUrl: string) => [
  http.get(`${baseUrl}/export/images.csv`, async () => {
    await delay(MOCK_DELAY);

    const csv = [CSV_HEADER.join(','), ...toRows().map(toCsvLine)].join(CSV_LINE_BREAK) + CSV_LINE_BREAK;

    return new HttpResponse(csv, {
      headers: { 'content-type': CSV_CONTENT_TYPE, 'content-disposition': attachment(`${FILE_BASE}.csv`) },
    });
  }),
  http.get(`${baseUrl}/export/images.json`, async () => {
    await delay(MOCK_DELAY);

    return HttpResponse.json(
      { exportedAt: nowIso(), images: mockStore.images.map(toImageExport) },
      { headers: { 'content-disposition': attachment(`${FILE_BASE}.json`) } },
    );
  }),
  http.get(`${baseUrl}/export/images.xlsx`, async () => {
    await delay(MOCK_DELAY);

    const header = CSV_HEADER.map((title) => ({ value: title, fontWeight: 'bold' as const }));
    const blob = await writeExcelFile([header, ...toRows()]).toBlob();

    return new HttpResponse(blob, {
      headers: { 'content-type': XLSX_CONTENT_TYPE, 'content-disposition': attachment(`${FILE_BASE}.xlsx`) },
    });
  }),
];
