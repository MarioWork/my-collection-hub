import { http, HttpResponse } from 'msw/http';
import { delay } from 'msw/utils/delay';
import { MOCK_DELAY } from '@mocks/handlers';
import {
  attachment,
  CSV_CONTENT_TYPE,
  entryCsvHeader,
  readScopedExport,
  toCells,
  toCsv,
} from './entriesExportMockUtils';

export default (baseUrl: string) => [
  http.get(`${baseUrl}/export/entries.csv`, async ({ request }) => {
    await delay(MOCK_DELAY);

    const scoped = readScopedExport(request.url);

    if (scoped instanceof Response) return scoped;

    const header = entryCsvHeader(scoped.section);
    const csv = toCsv(
      header,
      scoped.lines.map((line) => toCells(line, header)),
    );

    return new HttpResponse(csv, {
      headers: { 'content-type': CSV_CONTENT_TYPE, 'content-disposition': attachment(`${scoped.fileBase}.csv`) },
    });
  }),
];
