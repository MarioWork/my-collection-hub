import { buildApp, type App } from '../../app.ts';
import { resetTestDb } from '../../testDb.ts';
import { copyEntryFile, listEntryFolder } from '../../lib/imageStorage.ts';
import {
  createBook,
  createFunko,
  createLegoSet,
  createStatue,
  makeImage,
  type SignedInClient,
  signIn,
  toFormData,
} from '../../testFixtures.ts';

const URL = '/images';
const LOOSE_FILE_NAME = 'leftover.webp';

type ImageEntry = {
  key: string;
  id: number | null;
  entry: { name: string } | null;
  fileName: string;
  isMain: boolean;
  sizeBytes: number;
  sizeCount: number;
  width: number | null;
  createdAt: string;
};
type ListBody = { data: ImageEntry[]; totalResultNumber: number };
type ImageGroupBody = {
  key: string;
  entry: { name: string } | null;
  imageCount: number;
  sizeBytes: number;
  images: ImageEntry[];
};
type GroupListBody = { data: ImageGroupBody[]; totalResultNumber: number };

// More room than Vitest's 5 s default: it stores real images with sharp before listing them, and under a busy
// machine (other test files in parallel) a test here took over 5 s, so a load spike timed one out at random.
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

async function uploadImage(entryId: number, width = 64, client = api): Promise<void> {
  await client.inject({
    method: 'POST',
    url: `/entries/${entryId}/images`,
    payload: toFormData([{ buffer: await makeImage({ width, noise: true }) }]),
  });
}

// Two images on Eleven (the first is the main one), one on Groot, and a loose file in Groot's folder that no row uses.
async function seedImages() {
  const eleven = await createFunko({ name: 'Eleven' });
  const groot = await createFunko({ name: 'Groot' });
  await uploadImage(eleven.id, 64);
  await uploadImage(eleven.id, 200);
  await uploadImage(groot.id, 120);

  await copyFirstLargeFile(groot.id);

  return { eleven, groot };
}

// A copy of the funko's first full-size file under a name no row uses: a loose file.
async function copyFirstLargeFile(entryId: number): Promise<void> {
  const files = await listEntryFolder(entryId);
  const [large] = files.filter((file) => !file.includes('.md.') && !file.includes('.sm.'));

  await copyEntryFile(entryId, large ?? '', LOOSE_FILE_NAME);
}

describe('GET /images', () => {
  it('lists every image row with its funko and the loose files without one when no params are sent', async () => {
    await seedImages();

    const response = await api.inject({ method: 'GET', url: URL });

    expect(response.statusCode).toBe(200);
    const body = response.json<ListBody>();
    expect(body.totalResultNumber).toBe(4);
    const loose = body.data.filter((entry) => entry.entry === null);
    expect(loose).toHaveLength(1);
    expect(loose[0]).toMatchObject({ id: null, fileName: LOOSE_FILE_NAME, sizeCount: 1, isMain: false });
    expect(loose[0]?.width).toBeGreaterThan(0);
    const mains = body.data.filter((entry) => entry.isMain).map((entry) => entry.entry?.name);
    expect(mains.sort()).toEqual(['Eleven', 'Groot']);
  });

  it('keeps only the loose files or only the rows when hasEntry is false or true', async () => {
    await seedImages();

    const loose = await api.inject({ method: 'GET', url: URL, query: { hasEntry: 'false' } });
    const linked = await api.inject({ method: 'GET', url: URL, query: { hasEntry: 'true' } });

    expect(loose.json<ListBody>().data.map((entry) => entry.fileName)).toEqual([LOOSE_FILE_NAME]);
    expect(linked.json<ListBody>().totalResultNumber).toBe(3);
  });

  it('matches the funko name and the file name when q is set', async () => {
    await seedImages();

    const byFunko = await api.inject({ method: 'GET', url: URL, query: { q: 'elev' } });
    const byFile = await api.inject({ method: 'GET', url: URL, query: { q: 'leftover' } });

    expect(byFunko.json<ListBody>().data.map((entry) => entry.entry?.name)).toEqual(['Eleven', 'Eleven']);
    expect(byFile.json<ListBody>().data.map((entry) => entry.fileName)).toEqual([LOOSE_FILE_NAME]);
  });

  it('sorts by size in either direction and pages the result when SIZE and a page are sent', async () => {
    await seedImages();

    const ascending = await api.inject({
      method: 'GET',
      url: URL,
      query: { sorting_fields: 'SIZE', direction: 'ASC' },
    });
    const descending = await api.inject({
      method: 'GET',
      url: URL,
      query: { sorting_fields: 'SIZE', direction: 'DESC', size: '2', page: '2' },
    });

    const sizes = ascending.json<ListBody>().data.map((entry) => entry.sizeBytes);
    expect(sizes).toEqual([...sizes].sort((first, second) => first - second));
    const secondPage = descending.json<ListBody>();
    expect(secondPage.data).toHaveLength(2);
    expect(secondPage.data.map((entry) => entry.sizeBytes)).toEqual(sizes.slice(0, 2).reverse());
  });

  it("keeps one section's images, without the loose files, when section is set", async () => {
    await seedImages();
    const bonsai = await createLegoSet({ name: 'Bonsai Tree', setNumber: '10281' });
    await uploadImage(bonsai.id);

    const lego = await api.inject({ method: 'GET', url: URL, query: { section: 'LEGO' } });
    const funko = await api.inject({ method: 'GET', url: URL, query: { section: 'FUNKO' } });

    expect(lego.json<ListBody>().data.map((image) => image.entry?.name)).toEqual(['Bonsai Tree']);
    expect(funko.json<ListBody>().totalResultNumber).toBe(3);
  });

  it("gives each entry its section's code (number, set number, ISBN, none) when the images are listed", async () => {
    const groot = await createFunko({ name: 'Groot', number: '1203' });
    const bonsai = await createLegoSet({ name: 'Bonsai Tree', setNumber: '10281' });
    const dune = await createBook({ name: 'Dune', isbn: '9780441013593' });
    const hulk = await createStatue({ name: 'Hulk' });
    for (const entry of [groot, bonsai, dune, hulk]) await uploadImage(entry.id);

    const response = await api.inject({ method: 'GET', url: URL, query: { sorting_fields: 'NAME', direction: 'ASC' } });

    expect(response.json<ListBody>().data.map((image) => image.entry)).toEqual([
      expect.objectContaining({ name: 'Bonsai Tree', section: 'LEGO', code: '10281' }),
      expect.objectContaining({ name: 'Dune', section: 'BOOKS', code: '9780441013593' }),
      expect.objectContaining({ name: 'Groot', section: 'FUNKO', code: '1203' }),
      expect.objectContaining({ name: 'Hulk', section: 'STATUES', code: null }),
    ]);
  });

  it('matches the code too when q is set', async () => {
    const bonsai = await createLegoSet({ name: 'Bonsai Tree', setNumber: '10281' });
    await uploadImage(bonsai.id);

    const response = await api.inject({ method: 'GET', url: URL, query: { q: '1028' } });

    expect(response.json<ListBody>().data.map((image) => image.entry?.name)).toEqual(['Bonsai Tree']);
  });

  it('returns 400 with VALIDATION_ERROR when the section is unknown', async () => {
    const response = await api.inject({ method: 'GET', url: URL, query: { section: 'COMICS' } });

    expect(response.statusCode).toBe(400);
    expect(response.json<{ code: string }>().code).toBe('VALIDATION_ERROR');
  });

  it('returns 400 with VALIDATION_ERROR when the sort field is unknown', async () => {
    const response = await api.inject({ method: 'GET', url: URL, query: { sorting_fields: 'COLOUR' } });

    expect(response.statusCode).toBe(400);
    expect(response.json<{ code: string }>().code).toBe('VALIDATION_ERROR');
  });
});

describe('GET /images/groups', () => {
  it('groups by funko with counts and total sizes, biggest first and loose files last, when no params are sent', async () => {
    await seedImages();

    const response = await api.inject({ method: 'GET', url: `${URL}/groups` });

    expect(response.statusCode).toBe(200);
    const body = response.json<GroupListBody>();
    expect(body.totalResultNumber).toBe(3);
    expect(body.data.map((group) => group.entry?.name ?? group.key)).toEqual(['Eleven', 'Groot', 'loose']);
    const [eleven] = body.data;
    expect(eleven?.imageCount).toBe(2);
    expect(eleven?.sizeBytes).toBe(eleven?.images.reduce((total, image) => total + image.sizeBytes, 0));
  });

  it('filters and searches before grouping when q and hasEntry are set', async () => {
    await seedImages();

    const response = await api.inject({ method: 'GET', url: `${URL}/groups`, query: { q: 'groot', hasEntry: 'true' } });

    expect(response.json<GroupListBody>().data.map((group) => group.entry?.name)).toEqual(['Groot']);
  });

  it('returns 400 with VALIDATION_ERROR when the page size is above the cap', async () => {
    const response = await api.inject({ method: 'GET', url: `${URL}/groups`, query: { size: '101' } });

    expect(response.statusCode).toBe(400);
    expect(response.json<{ code: string }>().code).toBe('VALIDATION_ERROR');
  });
});
