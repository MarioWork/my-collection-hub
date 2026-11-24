// Issue #101: every section's list has the same "what's missing" filters (hasTags, hasImages) and the same shared
// sorts (relevance, category), whatever the section adds on top.
import { buildApp, type App } from '../../app.ts';
import type { Section } from '../../lib/sections.ts';
import { resetTestDb } from '../../testDb.ts';
import {
  createBook,
  createCategory,
  createFunko,
  createItem,
  createLegoSet,
  createGame,
  createMediaTitle,
  createStatue,
  createTag,
  defaultCollectionId,
  makeImage,
  type SignedInClient,
  signIn,
  toFormData,
} from '../../testFixtures.ts';

type EntryOverrides = { name: string; categoryId?: number | null };

type ListCase = {
  section: Section;
  url: string;
  create: (overrides: EntryOverrides) => Promise<{ id: number }>;
  // Funko requires a category, so it never has an entry without one.
  hasOptionalCategory: boolean;
};

type ListBody = { data: { name: string }[]; totalResultNumber: number };

const LIST_CASES: ListCase[] = [
  {
    section: 'FUNKO',
    url: '/funkos',
    create: ({ name, categoryId }) => createFunko({ name, categoryId: categoryId ?? undefined }),
    hasOptionalCategory: false,
  },
  { section: 'STATUES', url: '/statues', create: createStatue, hasOptionalCategory: true },
  { section: 'MEDIA', url: '/media', create: createMediaTitle, hasOptionalCategory: true },
  { section: 'GAMES', url: '/games', create: createGame, hasOptionalCategory: true },
  { section: 'LEGO', url: '/lego', create: createLegoSet, hasOptionalCategory: true },
  { section: 'BOOKS', url: '/books', create: createBook, hasOptionalCategory: true },
];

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

describe.each(LIST_CASES)('GET $url', ({ section, url, create, hasOptionalCategory }) => {
  // The entry, with one copy in the section's Owned.
  async function createOwned(overrides: EntryOverrides, tagIds: number[] = []): Promise<{ id: number }> {
    const entry = await create(overrides);
    await createItem(await defaultCollectionId(section), entry.id, { tagIds });

    return entry;
  }

  async function listNames(query: Record<string, string>): Promise<string[]> {
    const response = await api.inject({ method: 'GET', url, query });

    expect(response.statusCode).toBe(200);

    return response.json<ListBody>().data.map((entry) => entry.name);
  }

  it('splits the entries with and without images when hasImages is true or false', async () => {
    const pictured = await createOwned({ name: 'Pictured' });
    await createOwned({ name: 'Bare' });
    await api.inject({
      method: 'POST',
      url: `/entries/${pictured.id}/images`,
      payload: toFormData([{ buffer: await makeImage() }]),
    });

    expect(await listNames({ hasImages: 'true' })).toEqual(['Pictured']);
    expect(await listNames({ hasImages: 'false' })).toEqual(['Bare']);
  });

  it('splits the entries whose copies carry a tag from the rest when hasTags is true or false', async () => {
    const tag = await createTag('Signed', section);
    await createOwned({ name: 'Tagged' }, [tag.id]);
    await createOwned({ name: 'Untagged' });

    expect(await listNames({ hasTags: 'true' })).toEqual(['Tagged']);
    expect(await listNames({ hasTags: 'false' })).toEqual(['Untagged']);
  });

  it('puts the exact name first, then names starting with the search, when sorting by RELEVANCE', async () => {
    await createOwned({ name: 'Alpha Hulk' });
    await createOwned({ name: 'Hulk Buster' });
    await createOwned({ name: 'Hulk' });

    expect(await listNames({ q: 'hulk', sorting_fields: 'RELEVANCE' })).toEqual(['Hulk', 'Hulk Buster', 'Alpha Hulk']);
    expect(await listNames({ q: 'hulk', sorting_fields: 'RELEVANCE', direction: 'DESC' })).toEqual([
      'Alpha Hulk',
      'Hulk Buster',
      'Hulk',
    ]);
  });

  it('takes an underscore in the search as itself when ranking the exact name', async () => {
    await createOwned({ name: 'R2_D2' });
    await createOwned({ name: 'R2_D2 Mini' });

    // Descending puts the exact name last, so it only lands there when the exact tier found it.
    expect(await listNames({ q: 'r2_d2', sorting_fields: 'RELEVANCE', direction: 'DESC' })).toEqual([
      'R2_D2 Mini',
      'R2_D2',
    ]);
  });

  it('ranks only the literal name as exact when the search holds an underscore', async () => {
    const tag = await createTag('r2_d2', section);
    await createOwned({ name: 'R2xD2' }, [tag.id]);
    await createOwned({ name: 'R2_D2' });

    expect(await listNames({ q: 'r2_d2', sorting_fields: 'RELEVANCE' })).toEqual(['R2_D2', 'R2xD2']);
    expect(await listNames({ q: 'r2_d2', sorting_fields: 'RELEVANCE', direction: 'DESC' })).toEqual(['R2xD2', 'R2_D2']);
  });

  it('sorts by relevance when a search is sent with no sort, and by name without one', async () => {
    await createOwned({ name: 'Alpha Hulk' });
    await createOwned({ name: 'Hulk' });

    expect(await listNames({ q: 'hulk' })).toEqual(['Hulk', 'Alpha Hulk']);
    expect(await listNames({})).toEqual(['Alpha Hulk', 'Hulk']);
  });

  it("orders by the category's name when sorting by CATEGORY", async () => {
    const zebra = await createCategory('Zebra', section);
    const apple = await createCategory('Apple', section);
    await createOwned({ name: 'In zebra', categoryId: zebra.id });
    await createOwned({ name: 'In apple', categoryId: apple.id });

    expect(await listNames({ sorting_fields: 'CATEGORY' })).toEqual(['In apple', 'In zebra']);
    expect(await listNames({ sorting_fields: 'CATEGORY', direction: 'DESC' })).toEqual(['In zebra', 'In apple']);
  });

  it.runIf(hasOptionalCategory)(
    'puts the entries with no category last either way when sorting by CATEGORY',
    async () => {
      const apple = await createCategory('Apple', section);
      const zebra = await createCategory('Zebra', section);
      await createOwned({ name: 'Loose' });
      await createOwned({ name: 'In apple', categoryId: apple.id });
      await createOwned({ name: 'In zebra', categoryId: zebra.id });

      expect(await listNames({ sorting_fields: 'CATEGORY' })).toEqual(['In apple', 'In zebra', 'Loose']);
      expect(await listNames({ sorting_fields: 'CATEGORY', direction: 'DESC' })).toEqual([
        'In zebra',
        'In apple',
        'Loose',
      ]);
    },
  );

  it('continues the next page from the right tier when a relevance sort is paged', async () => {
    await createOwned({ name: 'Alpha Hulk' });
    await createOwned({ name: 'Beta Hulk' });
    await createOwned({ name: 'Hulk Buster' });
    await createOwned({ name: 'Hulk' });

    const query = { q: 'hulk', sorting_fields: 'RELEVANCE', size: '3' };
    const response = await api.inject({ method: 'GET', url, query: { ...query, page: '2' } });

    expect(await listNames(query)).toEqual(['Hulk', 'Hulk Buster', 'Alpha Hulk']);
    expect(response.json<ListBody>()).toMatchObject({ data: [{ name: 'Beta Hulk' }], totalResultNumber: 4 });
  });
});
