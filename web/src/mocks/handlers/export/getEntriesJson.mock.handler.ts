import { nowIso } from '@mocks/mockStoreUtils';
import { http, HttpResponse } from 'msw/http';
import { delay } from 'msw/utils/delay';
import { MOCK_DELAY } from '@mocks/handlers';
import { notFound } from '@mocks/mockResponses';
import { attachment, readScopedExport, toEntryTree } from './entriesExportMockUtils';

// One object per entry with its items inside, like the API.
export default (baseUrl: string) => [
  http.get(`${baseUrl}/export/entries.json`, async ({ request }) => {
    await delay(MOCK_DELAY);

    const scoped = readScopedExport(request.url);

    if (!scoped) return notFound('Export filter', request.url);

    return HttpResponse.json(
      { exportedAt: nowIso(), section: scoped.section, scope: scoped.scope, entries: toEntryTree(scoped.lines) },
      { headers: { 'content-disposition': attachment(`${scoped.fileBase}.json`) } },
    );
  }),
];
