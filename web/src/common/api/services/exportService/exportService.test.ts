import { ExportFormatUtil, ExportListKindUtil, ExportScopeUtil, SectionUtil } from '@app-types/utility';
import { mockStore } from '@mocks/mockStore';
import { TEST_BASE_API_URL } from '@mocks/server';
import exportService from './exportService';

// The id of the Statues section's "Owned" collection in the mock store.
function statuesOwnedId(): number {
  const owned = mockStore.collections.find(
    (collection) => collection.section === SectionUtil.STATUES && collection.name === 'Owned',
  );

  return owned?.id ?? 0;
}

// Reads the whole file, like a browser saving it. A body left unread keeps the mocked socket paused, and closing it
// then makes undici assert (an unhandled error that fails the run even when every test passes).
async function download(url: string): Promise<Response> {
  const response = await fetch(url);

  await response.arrayBuffer();

  return response;
}

describe('getExportJsonUrl', () => {
  it('points at the full export under the API base url', () => {
    expect(exportService.getExportJsonUrl()).toBe(`${TEST_BASE_API_URL}/export`);
  });

  it('downloads the whole collection as a named JSON file', async () => {
    const response = await download(exportService.getExportJsonUrl());

    expect(response.status).toBe(200);
    expect(response.headers.get('content-disposition')).toBe('attachment; filename="my-collection-hub.json"');
  });
});

describe('getExportCsvUrl', () => {
  it('points at the items CSV under the API base url', () => {
    expect(exportService.getExportCsvUrl()).toBe(`${TEST_BASE_API_URL}/export/items.csv`);
  });

  it('downloads the items as a named CSV file', async () => {
    const response = await download(exportService.getExportCsvUrl());

    expect(response.status).toBe(200);
    expect(response.headers.get('content-disposition')).toBe('attachment; filename="my-collection-hub-items.csv"');
  });

  it('writes the items of every section, each line naming its section', async () => {
    const response = await fetch(exportService.getExportCsvUrl());
    const lines = (await response.text()).trim().split('\r\n');
    const sections = new Set(lines.slice(1).map((line) => line.split(',')[0]));

    expect(lines[0]?.startsWith('section,collection,entry_id,name,category,number,')).toBe(true);
    expect(sections).toEqual(new Set(['Funko', 'Statues', 'Books', 'Media', 'Games', 'Lego']));
  });
});

describe('getEntriesExportUrl', () => {
  it.each([
    [ExportScopeUtil.CATEGORY, 'categoryId'],
    [ExportScopeUtil.SERIES, 'seriesId'],
    [ExportScopeUtil.MAKER, 'makerId'],
    [ExportScopeUtil.SCALE, 'scaleId'],
    [ExportScopeUtil.PLATFORM, 'platformId'],
    [ExportScopeUtil.AUTHOR, 'authorId'],
    [ExportScopeUtil.COLLECTION, 'collectionId'],
    [ExportScopeUtil.TAG, 'tagId'],
    [ExportScopeUtil.ENTRY, 'entryId'],
  ])('points at the section’s entries file narrowed by %s when given an id', (scope, param) => {
    expect(exportService.getEntriesExportUrl(ExportFormatUtil.CSV, SectionUtil.BOOKS, scope, 7)).toMatch(
      new RegExp(`/export/entries\\.csv\\?section=BOOKS&${param}=7$`),
    );
  });

  it.each([ExportFormatUtil.SPREADSHEET, ExportFormatUtil.CSV, ExportFormatUtil.JSON])(
    'downloads a .%s file named after the collection when asked for that format',
    async (format) => {
      const response = await download(
        exportService.getEntriesExportUrl(format, SectionUtil.STATUES, ExportScopeUtil.COLLECTION, statuesOwnedId()),
      );

      expect(response.status).toBe(200);
      expect(response.headers.get('content-disposition')).toBe(`attachment; filename="collection-owned.${format}"`);
    },
  );

  it('carries the section’s own columns when one section’s entries are downloaded as CSV', async () => {
    const response = await fetch(
      exportService.getEntriesExportUrl(
        ExportFormatUtil.CSV,
        SectionUtil.STATUES,
        ExportScopeUtil.COLLECTION,
        statuesOwnedId(),
      ),
    );
    const [header] = (await response.text()).split('\r\n');

    expect(header).toBe(
      'collection,entry_id,name,category,maker,scale,quantity,condition,purchase_price,purchase_currency,purchased_at,tags,notes,image_urls',
    );
  });

  it('answers 400 when two filters are sent at once', async () => {
    const url = exportService.getEntriesExportUrl(ExportFormatUtil.CSV, SectionUtil.FUNKO, ExportScopeUtil.TAG, 1);

    const response = await download(`${url}&categoryId=1`);

    expect(response.status).toBe(400);
  });

  it('answers 404 when the section has no such category', async () => {
    const response = await download(
      exportService.getEntriesExportUrl(ExportFormatUtil.JSON, SectionUtil.FUNKO, ExportScopeUtil.CATEGORY, 999),
    );

    expect(response.status).toBe(404);
  });
});

describe('getListExportUrl', () => {
  it.each([true, false])(
    'downloads one section’s tags with includeEntries=%s as a named file',
    async (includeEntries) => {
      const response = await download(
        exportService.getListExportUrl(ExportFormatUtil.CSV, SectionUtil.LEGO, ExportListKindUtil.TAGS, includeEntries),
      );
      const suffix = includeEntries ? '-with-entries' : '';

      expect(response.status).toBe(200);
      expect(response.headers.get('content-disposition')).toBe(
        `attachment; filename="my-collection-hub-lego-tags${suffix}.csv"`,
      );
    },
  );

  it('writes each collection’s total spent with its cents when collections are downloaded as CSV', async () => {
    const response = await fetch(
      exportService.getListExportUrl(ExportFormatUtil.CSV, SectionUtil.FUNKO, ExportListKindUtil.COLLECTIONS, false),
    );
    const [header, ...rows] = (await response.text()).trim().split('\r\n');
    const totalSpentIndex = header?.split(',').indexOf('total_spent') ?? -1;

    const totalsSpent = rows.map((row) => row.split(',')[totalSpentIndex]);

    expect(totalsSpent.length).toBeGreaterThan(0);
    expect(totalsSpent.every((total) => total !== undefined && /^\d+\.\d{2}$/.test(total))).toBe(true);
  });

  it('downloads the makers of the Statues section with their statue counts', async () => {
    const response = await fetch(
      exportService.getListExportUrl(ExportFormatUtil.CSV, SectionUtil.STATUES, ExportListKindUtil.MAKERS, false),
    );
    const [header, firstRow] = (await response.text()).split('\r\n');

    expect(header).toBe('id,name,entry_count');
    expect(firstRow).toMatch(/^\d+,[^,]+,\d+$/);
  });
});

describe('getImagesExportUrl', () => {
  it.each([ExportFormatUtil.SPREADSHEET, ExportFormatUtil.CSV, ExportFormatUtil.JSON])(
    'downloads every image as a .%s file when asked for that format',
    async (format) => {
      const response = await download(exportService.getImagesExportUrl(format));

      expect(response.status).toBe(200);
      expect(response.headers.get('content-disposition')).toBe(
        `attachment; filename="my-collection-hub-images.${format}"`,
      );
    },
  );
});
