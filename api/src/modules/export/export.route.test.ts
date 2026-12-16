import { buildApp, type App } from '../../app.ts';
import { resetTestDb } from '../../testDb.ts';
import {
  createAuthor,
  createBook,
  createCategory,
  createCollection,
  createFunko,
  createGame,
  createItem,
  createLegoSet,
  createMaker,
  createMediaTitle,
  createPlatform,
  createScale,
  createSeries,
  createStatue,
  createTag,
  expectSectionRequired,
  makeImage,
  type SignedInClient,
  signIn,
  toFormData,
} from '../../testFixtures.ts';
import { readXlsxFile } from '../../testXlsx.ts';

// More room than Vitest's 5 s default: it seeds every section and builds spreadsheets with embedded images, and under a busy machine (other test files
// in parallel) a test here took 3 to 4 s, so a load spike timed one out at random.
const SLOW_TEST_TIMEOUT_MS = 15_000;
vi.setConfig({ testTimeout: SLOW_TEST_TIMEOUT_MS });

let app: App;
let api: SignedInClient;

beforeAll(async () => {
  app = await buildApp();
});

afterAll(async () => {
  await app.close();
});

beforeEach(async () => {
  await resetTestDb();
  api = await signIn(app);
});

async function seed() {
  const marvel = await createCategory('Pop! Marvel');
  const owned = await createCollection({ name: 'Owned', isDefault: true });
  const box = await createTag('Box 3');
  const homecoming = await createSeries('Homecoming');
  const funko = await createFunko({
    name: 'Spider-Man, "Classic"',
    number: '03',
    categoryId: marvel.id,
    seriesId: homecoming.id,
  });
  await createItem(owned.id, funko.id, { purchasePriceCents: 1499, purchasedAt: '2024-03-02', tagIds: [box.id] });

  return { marvel, owned, box, homecoming, funko };
}

describe('GET /export', () => {
  it('carries the Funko section in its own block when there is data', async () => {
    const { funko, box, homecoming } = await seed();

    const response = await api.inject({ method: 'GET', url: '/export' });

    expect(response.statusCode).toBe(200);
    expect(response.headers['content-disposition']).toContain('attachment');
    const body = response.json<{
      funko: {
        funkos: { id: number; seriesId: number | null }[];
        series: { id: number; name: string }[];
        items: { entryId: number; tagIds: number[] }[];
        collections: unknown[];
        categories: unknown[];
        tags: unknown[];
      };
    }>();
    expect(body).not.toHaveProperty('funkos');
    expect(body.funko.funkos.map((row) => [row.id, row.seriesId])).toEqual([[funko.id, homecoming.id]]);
    expect(body.funko.series).toEqual([{ id: homecoming.id, name: 'Homecoming' }]);
    expect(body.funko.items[0]).toMatchObject({ entryId: funko.id, tagIds: [box.id] });
    expect(body.funko.categories).toHaveLength(1);
    expect(body.funko.collections).toHaveLength(2);
    expect(body.funko.tags).toHaveLength(1);
  });
  it('carries the Statues section in its own block when statues exist', async () => {
    const maker = await createMaker('Sideshow');
    const owned = await createCollection({ name: 'Owned', section: 'STATUES' });
    const groot = await createStatue({ name: 'Groot', makerId: maker.id });
    await createItem(owned.id, groot.id);

    const response = await api.inject({ method: 'GET', url: '/export' });

    const body = response.json<{
      funko: { funkos: unknown[] };
      statues: {
        makers: { id: number; name: string }[];
        statues: { id: number; name: string; makerId: number | null }[];
        items: { entryId: number }[];
      };
    }>();
    expect(body.funko.funkos).toEqual([]);
    expect(body.statues.makers).toEqual([{ id: maker.id, name: 'Sideshow' }]);
    expect(body.statues.statues).toEqual([expect.objectContaining({ id: groot.id, name: 'Groot', makerId: maker.id })]);
    expect(body.statues.items).toEqual([expect.objectContaining({ entryId: groot.id })]);
  });

  it('carries the Media section in its own block when titles exist', async () => {
    const owned = await createCollection({ name: 'Owned', section: 'MEDIA' });
    const alien = await createMediaTitle({ name: 'Alien', type: 'MOVIE', year: 1979 });
    await createItem(owned.id, alien.id);

    const response = await api.inject({ method: 'GET', url: '/export' });

    const body = response.json<{
      media: { titles: { id: number; name: string; type: string | null; year: number | null }[]; items: object[] };
    }>();
    expect(body.media.titles).toEqual([
      expect.objectContaining({ id: alien.id, name: 'Alien', type: 'MOVIE', year: 1979 }),
    ]);
    expect(body.media.items).toEqual([expect.objectContaining({ entryId: alien.id })]);
  });

  it('carries the Games section in its own block when games exist', async () => {
    const platform = await createPlatform('Switch');
    const owned = await createCollection({ name: 'Owned', section: 'GAMES' });
    const zelda = await createGame({ name: 'Zelda', platformId: platform.id, format: 'CARTRIDGE', year: 2023 });
    await createItem(owned.id, zelda.id);

    const response = await api.inject({ method: 'GET', url: '/export' });

    const body = response.json<{
      games: {
        platforms: { id: number; name: string }[];
        games: { id: number; name: string; platformId: number | null; format: string | null; year: number | null }[];
        items: { entryId: number }[];
      };
    }>();
    expect(body.games.platforms).toEqual([{ id: platform.id, name: 'Switch' }]);
    expect(body.games.games).toEqual([
      expect.objectContaining({
        id: zelda.id,
        name: 'Zelda',
        platformId: platform.id,
        format: 'CARTRIDGE',
        year: 2023,
      }),
    ]);
    expect(body.games.items).toEqual([expect.objectContaining({ entryId: zelda.id })]);
  });

  it('carries the Lego section in its own block when sets exist', async () => {
    const starWars = await createCategory('Star Wars', 'LEGO');
    const owned = await createCollection({ name: 'Owned', section: 'LEGO' });
    const falcon = await createLegoSet({ name: 'Millennium Falcon', categoryId: starWars.id, setNumber: '75192' });
    await createItem(owned.id, falcon.id);

    const response = await api.inject({ method: 'GET', url: '/export' });

    const body = response.json<{
      lego: {
        categories: { id: number; name: string }[];
        sets: { id: number; setNumber: string | null }[];
        items: { entryId: number }[];
      };
    }>();
    expect(body.lego.categories).toEqual([{ id: starWars.id, name: 'Star Wars' }]);
    expect(body.lego.sets).toEqual([expect.objectContaining({ id: falcon.id, setNumber: '75192', pieceCount: null })]);
    expect(body.lego.items).toEqual([expect.objectContaining({ entryId: falcon.id })]);
  });

  it('carries the Books section in its own block when books exist', async () => {
    const author = await createAuthor('Terry Pratchett');
    const series = await createSeries('Discworld', 'BOOKS');
    const owned = await createCollection({ name: 'Owned', section: 'BOOKS' });
    const book = await createBook({ name: 'Mort', authorId: author.id, seriesId: series.id, format: 'PAPERBACK' });
    await createItem(owned.id, book.id);

    const response = await api.inject({ method: 'GET', url: '/export' });

    const body = response.json<{
      books: {
        authors: { id: number; name: string }[];
        series: { id: number; name: string }[];
        books: { id: number; name: string; authorId: number | null; seriesId: number | null; format: string | null }[];
        items: { entryId: number }[];
      };
    }>();
    expect(body.books.authors).toEqual([{ id: author.id, name: 'Terry Pratchett' }]);
    expect(body.books.series).toEqual([{ id: series.id, name: 'Discworld' }]);
    expect(body.books.books).toEqual([
      expect.objectContaining({ id: book.id, authorId: author.id, seriesId: series.id, format: 'PAPERBACK' }),
    ]);
    expect(body.books.items).toEqual([expect.objectContaining({ entryId: book.id })]);
  });
});

describe('GET /export/items.csv', () => {
  it('writes one quoted line per item with the price in units when an item has a price', async () => {
    const { funko } = await seed();

    const response = await api.inject({ method: 'GET', url: '/export/items.csv' });

    expect(response.statusCode).toBe(200);
    expect(response.headers['content-type']).toBe('text/csv; charset=utf-8');
    const [header, line] = response.body.split('\r\n');
    expect(header).toBe(
      'section,collection,entry_id,name,category,number,series,type,is_chase,exclusive,barcode,maker,scale,author,volume_number,isbn,format,year,platform,set_number,piece_count,quantity,condition,purchase_price,purchase_currency,purchased_at,tags,notes,image_urls',
    );
    expect(line).toBe(
      `Funko,Owned,${funko.id},"Spider-Man, ""Classic""",Pop! Marvel,03,Homecoming,POP,false,,,,,,,,,,,,,1,,14.99,EUR,2024-03-02,Box 3,,`,
    );
  });

  it('writes the items of every section, each with its own columns, when several sections have items', async () => {
    await seed();
    const maker = await createMaker('Sideshow');
    const statuesOwned = await createCollection({ name: 'Owned', section: 'STATUES' });
    const groot = await createStatue({ name: 'Groot', makerId: maker.id });
    await createItem(statuesOwned.id, groot.id);
    const legoOwned = await createCollection({ name: 'Owned', section: 'LEGO' });
    const falcon = await createLegoSet({ name: 'Falcon', setNumber: '75192', year: 2017 });
    await createItem(legoOwned.id, falcon.id);

    const response = await api.inject({ method: 'GET', url: '/export/items.csv' });

    const lines = response.body.trim().split('\r\n');
    expect(lines).toHaveLength(4);
    expect(lines.find((line) => line.startsWith('Statues,'))).toBe(
      `Statues,Owned,${groot.id},Groot,,,,,,,,Sideshow,,,,,,,,,,1,,,EUR,,,,`,
    );
    expect(lines.find((line) => line.startsWith('Lego,'))).toBe(
      `Lego,Owned,${falcon.id},Falcon,,,,,,,,,,,,,,2017,,75192,,1,,,EUR,,,,`,
    );
  });

  it('defuses formula-like text and keeps plain numbers when a cell starts with =, +, - or @', async () => {
    const { owned } = await seed();
    const marvel = await createCategory('=HYPERLINK("http://evil.example","Click")');
    const funko = await createFunko({ name: '@SUM(A1)', number: '-7', categoryId: marvel.id });
    await createItem(owned.id, funko.id, { notes: '+cmd', purchasePriceCents: 1499 });

    const response = await api.inject({ method: 'GET', url: '/export/items.csv' });

    const line = response.body.split('\r\n').find((row) => row.includes('SUM'));
    expect(line).toContain(`'@SUM(A1)`);
    expect(line).toContain(`"'=HYPERLINK(""http://evil.example"",""Click"")"`);
    expect(line).toContain(`'+cmd`);
    expect(line).toContain(',-7,');
    expect(line).toContain(',14.99,');
  });
});

describe('GET /export/entries.csv', () => {
  function csvLines(body: string): string[] {
    return body.trim().split('\r\n');
  }

  it('returns the category’s funkos, one in no collection included, when filtered by category', async () => {
    const { marvel } = await seed();
    const hulk = await createSeries('The Incredible Hulk');
    await createFunko({ name: 'Loose Hulk', categoryId: marvel.id, seriesId: hulk.id });
    await createFunko({ name: 'Other line' });

    const response = await api.inject({
      method: 'GET',
      url: '/export/entries.csv',
      query: { section: 'FUNKO', categoryId: String(marvel.id) },
    });

    expect(response.statusCode).toBe(200);
    expect(response.headers['content-disposition']).toBe('attachment; filename="category-pop-marvel.csv"');
    const lines = csvLines(response.body);
    expect(lines).toHaveLength(3);
    expect(lines[1]).toContain('Owned');
    expect(lines[2]).toMatch(/^,\d+,Loose Hulk,/);
    expect(response.body).not.toContain('Other line');
  });

  it('returns only the lines of that collection when filtered by collection', async () => {
    const { owned, funko } = await seed();
    const wishlist = await createCollection({ name: 'Wishlist' });
    await createItem(wishlist.id, funko.id);

    const response = await api.inject({
      method: 'GET',
      url: '/export/entries.csv',
      query: { section: 'FUNKO', collectionId: String(owned.id) },
    });

    expect(response.headers['content-disposition']).toBe('attachment; filename="collection-owned.csv"');
    const lines = csvLines(response.body);
    expect(lines).toHaveLength(2);
    expect(lines[1]?.startsWith('Owned,')).toBe(true);
  });

  it('returns only the items carrying the tag when filtered by tag', async () => {
    const { box, owned } = await seed();
    await createItem(owned.id, (await createFunko({ name: 'Untagged' })).id);

    const response = await api.inject({
      method: 'GET',
      url: '/export/entries.csv',
      query: { section: 'FUNKO', tagId: String(box.id) },
    });

    expect(response.headers['content-disposition']).toBe('attachment; filename="tag-box-3.csv"');
    expect(csvLines(response.body)).toHaveLength(2);
    expect(response.body).not.toContain('Untagged');
  });

  it('returns the series’ funkos when filtered by series', async () => {
    const { homecoming } = await seed();
    await createFunko({ name: 'In another series' });

    const response = await api.inject({
      method: 'GET',
      url: '/export/entries.csv',
      query: { section: 'FUNKO', seriesId: String(homecoming.id) },
    });

    expect(response.headers['content-disposition']).toBe('attachment; filename="series-homecoming.csv"');
    expect(csvLines(response.body)).toHaveLength(2);
  });

  it('returns 404 when the category does not exist', async () => {
    const response = await api.inject({
      method: 'GET',
      url: '/export/entries.csv',
      query: { section: 'FUNKO', categoryId: '999' },
    });

    expect(response.statusCode).toBe(404);
    expect(response.json()).toMatchObject({ code: 'NOT_FOUND' });
  });

  it.each([['seriesId'], ['collectionId'], ['tagId']])('returns 404 when the %s does not exist', async (filter) => {
    const response = await api.inject({
      method: 'GET',
      url: '/export/entries.csv',
      query: { section: 'FUNKO', [filter]: '999' },
    });

    expect(response.statusCode).toBe(404);
    expect(response.json()).toMatchObject({ code: 'NOT_FOUND' });
  });

  it('returns a statue section’s columns when one maker’s statues are exported', async () => {
    const sideshow = await createMaker('Sideshow');
    const scale = await createScale('1:4');
    const owned = await createCollection({ name: 'Owned', section: 'STATUES' });
    const groot = await createStatue({ name: 'Groot', makerId: sideshow.id, scaleId: scale.id });
    await createItem(owned.id, groot.id);
    await createStatue({ name: 'Other maker' });

    const response = await api.inject({
      method: 'GET',
      url: '/export/entries.csv',
      query: { section: 'STATUES', makerId: String(sideshow.id) },
    });

    expect(response.statusCode).toBe(200);
    expect(response.headers['content-disposition']).toBe('attachment; filename="maker-sideshow.csv"');
    expect(csvLines(response.body)).toEqual([
      'collection,entry_id,name,category,maker,scale,quantity,condition,purchase_price,purchase_currency,purchased_at,tags,notes,image_urls',
      `Owned,${groot.id},Groot,,Sideshow,1:4,1,,,EUR,,,,`,
    ]);
  });

  it('returns every entry of the section, named after it, when no filter is sent', async () => {
    const author = await createAuthor('Terry Pratchett');
    await createBook({ name: 'Mort', authorId: author.id, isbn: '9780552131063' });
    await seed();

    const response = await api.inject({ method: 'GET', url: '/export/entries.csv', query: { section: 'BOOKS' } });

    expect(response.headers['content-disposition']).toBe('attachment; filename="my-collection-hub-books.csv"');
    const lines = csvLines(response.body);
    expect(lines).toHaveLength(2);
    expect(lines[1]).toMatch(/^,\d+,Mort,,Terry Pratchett,,,9780552131063,,/);
  });

  it('returns 404 when the filter belongs to another section', async () => {
    const { marvel } = await seed();

    const response = await api.inject({
      method: 'GET',
      url: '/export/entries.csv',
      query: { section: 'STATUES', categoryId: String(marvel.id) },
    });

    expect(response.statusCode).toBe(404);
  });

  it('returns 400 when two filters are sent at once', async () => {
    const response = await api.inject({
      method: 'GET',
      url: '/export/entries.csv',
      query: { section: 'FUNKO', categoryId: '1', tagId: '1' },
    });

    expect(response.statusCode).toBe(400);
    expect(response.json()).toMatchObject({ code: 'VALIDATION_ERROR' });
  });
});

describe('GET /export/entries.json', () => {
  it('returns one entry per funko with its items inside when filtered by category', async () => {
    const { marvel, funko } = await seed();
    const wishlist = await createCollection({ name: 'Wishlist' });
    await createItem(wishlist.id, funko.id);
    const hulk = await createSeries('The Incredible Hulk');
    await createFunko({ name: 'Loose Hulk', categoryId: marvel.id, seriesId: hulk.id });

    const response = await api.inject({
      method: 'GET',
      url: '/export/entries.json',
      query: { section: 'FUNKO', categoryId: String(marvel.id) },
    });

    expect(response.statusCode).toBe(200);
    expect(response.headers['content-disposition']).toBe('attachment; filename="category-pop-marvel.json"');
    const body = response.json<{
      section: string;
      scope: unknown;
      entries: { name: string; series: string; items: unknown[] }[];
    }>();
    expect(body.section).toBe('FUNKO');
    expect(body.scope).toEqual({ kind: 'category', name: 'Pop! Marvel' });
    expect(body.entries.map(({ name, series, items }) => ({ name, series, itemCount: items.length }))).toEqual([
      { name: 'Spider-Man, "Classic"', series: 'Homecoming', itemCount: 2 },
      { name: 'Loose Hulk', series: 'The Incredible Hulk', itemCount: 0 },
    ]);
    expect(body.entries[0]?.items[0]).toMatchObject({ collection: 'Owned', purchasePrice: 14.99, tags: ['Box 3'] });
  });

  it('returns 404 when the tag does not exist', async () => {
    const response = await api.inject({
      method: 'GET',
      url: '/export/entries.json',
      query: { section: 'FUNKO', tagId: '999' },
    });

    expect(response.statusCode).toBe(404);
    expect(response.json()).toMatchObject({ code: 'NOT_FOUND' });
  });
});

describe('GET /export/entries.xlsx', () => {
  // An .xlsx is a zip file: it starts with the bytes "PK".
  const ZIP_SIGNATURE = 'PK';

  it('returns an .xlsx spreadsheet named after the collection when filtered by collection', async () => {
    const { owned } = await seed();

    const response = await api.inject({
      method: 'GET',
      url: '/export/entries.xlsx',
      query: { section: 'FUNKO', collectionId: String(owned.id) },
    });

    expect(response.statusCode).toBe(200);
    expect(response.headers['content-type']).toBe('application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
    expect(response.headers['content-disposition']).toBe('attachment; filename="collection-owned.xlsx"');
    expect(response.rawPayload.subarray(0, 2).toString('latin1')).toBe(ZIP_SIGNATURE);
  });

  it('returns 400 when the id is not a number', async () => {
    const response = await api.inject({
      method: 'GET',
      url: '/export/entries.xlsx',
      query: { section: 'FUNKO', seriesId: 'abc' },
    });

    expect(response.statusCode).toBe(400);
    expect(response.json()).toMatchObject({ code: 'VALIDATION_ERROR' });
  });
});

describe('GET /export/<list>.{csv,json,xlsx}', () => {
  function csvLines(body: string): string[] {
    return body.trim().split('\r\n');
  }

  it('returns every category with its entry count as CSV when entries are not included', async () => {
    await seed();
    await createCategory('Empty line');

    const response = await api.inject({ method: 'GET', url: '/export/categories.csv', query: { section: 'FUNKO' } });

    expect(response.statusCode).toBe(200);
    expect(response.headers['content-disposition']).toBe(
      'attachment; filename="my-collection-hub-funko-categories.csv"',
    );
    expect(csvLines(response.body)).toEqual([
      'id,name,entry_count',
      expect.stringMatching(/^\d+,Empty line,0$/),
      expect.stringMatching(/^\d+,Pop! Marvel,1$/),
    ]);
  });

  it('returns each tagged item once when tags are exported with their entries', async () => {
    const { owned, box, funko } = await seed();
    const shelf = await createTag('Shelf');
    await createItem(owned.id, (await createFunko({ name: 'Two tags' })).id, { tagIds: [box.id, shelf.id] });

    const response = await api.inject({
      method: 'GET',
      url: '/export/tags.csv',
      query: { section: 'FUNKO', includeEntries: 'true' },
    });

    expect(response.headers['content-disposition']).toBe(
      'attachment; filename="my-collection-hub-funko-tags-with-entries.csv"',
    );
    const lines = csvLines(response.body);
    expect(lines).toHaveLength(3);
    expect(lines.filter((line) => line.includes('Two tags'))).toHaveLength(1);
    expect(response.body).toContain(String(funko.id));
  });

  it('nests each collection’s entries when collections are exported as JSON with entries', async () => {
    const { owned } = await seed();
    await createCollection({ name: 'Wishlist' });

    const response = await api.inject({
      method: 'GET',
      url: '/export/collections.json',
      query: { section: 'FUNKO', includeEntries: 'true' },
    });

    expect(response.statusCode).toBe(200);
    const body = response.json<{
      includesEntries: boolean;
      rows: { id: number; name: string; totalSpent: number; entries: unknown[] }[];
    }>();
    expect(body.includesEntries).toBe(true);
    expect(body.rows.map(({ name, entries }) => [name, entries.length])).toEqual([
      ['Owned', 1],
      ['Wishlist', 0],
    ]);
    expect(body.rows.find((row) => row.id === owned.id)?.totalSpent).toBe(14.99);
  });

  it('leaves the entries out of the JSON when they are not asked for', async () => {
    await seed();

    const response = await api.inject({ method: 'GET', url: '/export/series.json', query: { section: 'FUNKO' } });

    expect(response.json<{ rows: object[] }>().rows[0]).not.toHaveProperty('entries');
  });

  it('returns one section’s makers with their statue count when makers are exported', async () => {
    const sideshow = await createMaker('Sideshow');
    await createMaker('Prime 1');
    await createStatue({ name: 'Groot', makerId: sideshow.id });

    const response = await api.inject({ method: 'GET', url: '/export/makers.csv', query: { section: 'STATUES' } });

    expect(response.statusCode).toBe(200);
    expect(response.headers['content-disposition']).toBe('attachment; filename="my-collection-hub-statues-makers.csv"');
    expect(csvLines(response.body)).toEqual([
      'id,name,entry_count',
      expect.stringMatching(/^\d+,Prime 1,0$/),
      `${sideshow.id},Sideshow,1`,
    ]);
  });

  it('nests each platform’s games with the Games columns when platforms are exported with entries', async () => {
    const platform = await createPlatform('Switch');
    await createGame({ name: 'Zelda', platformId: platform.id, format: 'CARTRIDGE', year: 2023 });

    const response = await api.inject({
      method: 'GET',
      url: '/export/platforms.json',
      query: { section: 'GAMES', includeEntries: 'true' },
    });

    const body = response.json<{ section: string; rows: { name: string; entries: object[] }[] }>();
    expect(body.section).toBe('GAMES');
    expect(body.rows[0]?.entries).toEqual([
      expect.objectContaining({ section: 'GAMES', name: 'Zelda', platform: 'Switch', format: 'CARTRIDGE', year: 2023 }),
    ]);
  });

  it('returns only that section’s collections when another section is asked for', async () => {
    await seed();
    await createCollection({ name: 'Funko shelf' });
    await createCollection({ name: 'Shelf', section: 'LEGO' });

    const response = await api.inject({ method: 'GET', url: '/export/collections.csv', query: { section: 'LEGO' } });

    const lines = csvLines(response.body);
    expect(lines[0]).toBe('id,name,is_default,item_count,pieces,total_spent,notes');
    expect(lines.slice(1).map((line) => line.split(',')[1])).toEqual(['Owned', 'Shelf', 'Wishlist']);
    expect(lines).toContainEqual(expect.stringMatching(/^\d+,Shelf,false,0,0,0\.00,$/));
  });

  it('folds each series shut over its entries, on one sheet, when entries are included', async () => {
    await seed();
    await createSeries('Empty series');

    const response = await api.inject({
      method: 'GET',
      url: '/export/series.xlsx',
      query: { section: 'FUNKO', includeEntries: 'true' },
    });

    expect(response.statusCode).toBe(200);
    expect(response.headers['content-disposition']).toBe(
      'attachment; filename="my-collection-hub-funko-series-with-entries.xlsx"',
    );
    expect(readXlsxFile(response.rawPayload, 'xl/worksheets/sheet2.xml')).toBeUndefined();
    const sheet = readXlsxFile(response.rawPayload, 'xl/worksheets/sheet1.xml') ?? '';
    // Header, "Empty series" (nothing to open), "Homecoming" (collapsed), its one funko (hidden inside the group).
    expect(sheet).toMatch(/<row r="3"[^>]*collapsed="1"/);
    expect(sheet).toMatch(/<row r="4"[^>]*outlineLevel="1"[^>]*hidden="1"/);
    // No filter arrows here: LibreOffice reads hidden rows inside a filter range as filtered out, not folded.
    expect(sheet).not.toContain('<autoFilter');
  });

  it('keeps the plain table when entries are not included', async () => {
    await seed();

    const response = await api.inject({ method: 'GET', url: '/export/series.xlsx', query: { section: 'FUNKO' } });

    const sheet = readXlsxFile(response.rawPayload, 'xl/worksheets/sheet1.xml') ?? '';
    expect(sheet).not.toContain('outlineLevel');
    expect(sheet).toContain('<autoFilter ref="A1:C2"/>');
  });

  it('returns 400 when includeEntries is not true or false', async () => {
    const response = await api.inject({
      method: 'GET',
      url: '/export/tags.csv',
      query: { section: 'FUNKO', includeEntries: 'yes' },
    });

    expect(response.statusCode).toBe(400);
    expect(response.json()).toMatchObject({ code: 'VALIDATION_ERROR' });
  });
});

describe('GET /export/entries.{csv,json,xlsx}?entryId=', () => {
  async function seedWithImages() {
    const { funko } = await seed();
    const images = [await makeImage({ width: 600, height: 800 }), await makeImage({ width: 800, height: 600 })];
    await api.inject({
      method: 'POST',
      url: `/entries/${funko.id}/images`,
      payload: toFormData(images.map((buffer) => ({ buffer }))),
    });

    return funko;
  }

  it('links every image in full size when one entry is exported as JSON', async () => {
    const funko = await seedWithImages();

    const response = await api.inject({
      method: 'GET',
      url: '/export/entries.json',
      query: { section: 'FUNKO', entryId: String(funko.id) },
    });

    expect(response.statusCode).toBe(200);
    expect(response.headers['content-disposition']).toBe('attachment; filename="funko-spider-man-classic.json"');
    const body = response.json<{ scope: unknown; entries: { imageUrls: string[] }[] }>();
    expect(body.scope).toEqual({ kind: 'entry', name: 'Spider-Man, "Classic"' });
    expect(body.entries).toHaveLength(1);
    expect(body.entries[0]?.imageUrls).toEqual([
      expect.stringMatching(new RegExp(`^http://localhost:5173/uploads/entries/${funko.id}/.+\\.webp$`)),
      expect.stringMatching(/\.webp$/),
    ]);
  });

  it('puts the image links in the last CSV column when one entry is exported as CSV', async () => {
    const funko = await seedWithImages();

    const response = await api.inject({
      method: 'GET',
      url: '/export/entries.csv',
      query: { section: 'FUNKO', entryId: String(funko.id) },
    });

    const [, line] = response.body.trim().split('\r\n');
    expect(line?.split(',').at(-1)?.split(' ')).toHaveLength(2);
  });

  it('embeds the images on a sheet of their own when one entry is exported as a spreadsheet', async () => {
    const funko = await seedWithImages();

    const response = await api.inject({
      method: 'GET',
      url: '/export/entries.xlsx',
      query: { section: 'FUNKO', entryId: String(funko.id) },
    });

    expect(response.statusCode).toBe(200);
    // The zip's file list: the Images sheet and the two images stored inside the file.
    expect(response.rawPayload.includes('xl/worksheets/sheet2.xml')).toBe(true);
    expect(response.rawPayload.includes('xl/media/sheet2-image1.jpeg')).toBe(true);
    expect(response.rawPayload.includes('xl/media/sheet2-image2.jpeg')).toBe(true);
  });

  it('gives each image its own short Open link when one entry is exported as a spreadsheet', async () => {
    const funko = await seedWithImages();

    const response = await api.inject({
      method: 'GET',
      url: '/export/entries.xlsx',
      query: { section: 'FUNKO', entryId: String(funko.id) },
    });

    const sheet = readXlsxFile(response.rawPayload, 'xl/worksheets/sheet1.xml') ?? '';
    expect(sheet).toMatch(
      /<f>HYPERLINK\("http:\/\/localhost:5173\/uploads\/entries\/\d+\/[^"]+\.webp","Open"\)<\/f>.*<f>HYPERLINK\("[^"]+","Open"\)<\/f>/,
    );
  });

  it('keeps the spreadsheet to one sheet when the entry has no images', async () => {
    const { funko } = await seed();

    const response = await api.inject({
      method: 'GET',
      url: '/export/entries.xlsx',
      query: { section: 'FUNKO', entryId: String(funko.id) },
    });

    expect(response.rawPayload.includes('xl/worksheets/sheet2.xml')).toBe(false);
  });

  it('returns 404 when the entry does not exist', async () => {
    const response = await api.inject({
      method: 'GET',
      url: '/export/entries.csv',
      query: { section: 'FUNKO', entryId: '999' },
    });

    expect(response.statusCode).toBe(404);
    expect(response.json()).toMatchObject({ code: 'NOT_FOUND' });
  });
});

describe('GET /export/images.{csv,json,xlsx}', () => {
  it('lists every stored image with its entry and absolute links, but no file, when exported as JSON', async () => {
    const { funko } = await seed();
    await api.inject({
      method: 'POST',
      url: `/entries/${funko.id}/images`,
      payload: toFormData([{ buffer: await makeImage({ width: 600, height: 800 }) }]),
    });

    const response = await api.inject({ method: 'GET', url: '/export/images.json' });

    expect(response.statusCode).toBe(200);
    expect(response.headers['content-disposition']).toBe('attachment; filename="my-collection-hub-images.json"');
    const body = response.json<{ images: { entryId: number; entryName: string; isMain: boolean; url: string }[] }>();
    expect(body.images).toHaveLength(1);
    expect(body.images[0]).toMatchObject({
      entryId: funko.id,
      entrySection: 'FUNKO',
      entryName: 'Spider-Man, "Classic"',
      entryCode: '03',
      isMain: true,
    });
    expect(body.images[0]?.url).toMatch(/^http:\/\/localhost:5173\/uploads\/entries\/\d+\/.+\.webp$/);
  });

  it('writes one CSV line per image with its links when exported as CSV', async () => {
    const { funko } = await seed();
    await api.inject({
      method: 'POST',
      url: `/entries/${funko.id}/images`,
      payload: toFormData([{ buffer: await makeImage() }, { buffer: await makeImage({ width: 70 }) }]),
    });

    const response = await api.inject({ method: 'GET', url: '/export/images.csv' });

    const lines = response.body.trim().split('\r\n');
    expect(lines[0]).toBe(
      'entry_id,entry_section,entry_name,entry_code,file_name,is_main,width,height,size_bytes,uploaded_at,url,medium_url,small_url',
    );
    expect(lines).toHaveLength(3);
  });

  it('returns a spreadsheet of the images when exported as xlsx', async () => {
    const response = await api.inject({ method: 'GET', url: '/export/images.xlsx' });

    expect(response.statusCode).toBe(200);
    expect(response.headers['content-disposition']).toBe('attachment; filename="my-collection-hub-images.xlsx"');
  });
});

describe('GET /export of one section without a section', () => {
  it.each(['/export/entries.csv', '/export/entries.json', '/export/categories.csv', '/export/tags.xlsx'])(
    'answers 400 in words when %s names no section',
    async (url) => {
      const response = await api.inject({ method: 'GET', url });

      expectSectionRequired(response);
    },
  );
});
