// Issue #91 (ADR 0005): an entry only exists while it has a copy, so every section's create puts the new entry in at
// least one collection of its section, entry and copies together.
import { buildApp, type App } from '../../app.ts';
import { prisma } from '../../lib/prisma.ts';
import { SECTION_NAMES, type Section } from '../../lib/sections.ts';
import { resetTestDb } from '../../testDb.ts';
import {
  createCategory,
  createCollection,
  createSeries,
  defaultCollectionId,
  type SignedInClient,
  signIn,
} from '../../testFixtures.ts';

const MISSING_ID = 999;

type CreateCase = { section: Section; url: string; body: () => Promise<Record<string, unknown>> };

type CreatedBody = { id: number; collections: { id: number; name: string }[] };

// The smallest valid body of each section; a funko also needs its number, category and series.
const CREATE_CASES: CreateCase[] = [
  {
    section: 'FUNKO',
    url: '/funkos',
    body: async () => ({
      name: 'Groot',
      number: '1203',
      categoryId: (await createCategory()).id,
      seriesId: (await createSeries()).id,
    }),
  },
  { section: 'STATUES', url: '/statues', body: async () => ({ name: 'Groot' }) },
  { section: 'MEDIA', url: '/media', body: async () => ({ name: 'Alien' }) },
  { section: 'LEGO', url: '/lego', body: async () => ({ name: 'Bonsai Tree' }) },
  { section: 'BOOKS', url: '/books', body: async () => ({ name: 'Dune' }) },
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

describe.each(CREATE_CASES)('POST $url', ({ section, url, body }) => {
  it("saves the entry with one copy in each collection when collectionIds names its section's ones", async () => {
    const owned = await defaultCollectionId(section);
    const wishlist = await createCollection({ name: 'Wishlist', section });

    const response = await api.inject({
      method: 'POST',
      url,
      payload: { ...(await body()), collectionIds: [owned, wishlist.id, owned] },
    });

    expect(response.statusCode).toBe(201);
    const created = response.json<CreatedBody>();
    expect(created.collections.map((collection) => collection.id).sort()).toEqual([owned, wishlist.id].sort());
    const items = await prisma.collectionItem.findMany({ where: { entryId: created.id }, select: { quantity: true } });
    expect(items).toEqual([{ quantity: 1 }, { quantity: 1 }]);
  });

  it('returns 400 in words and saves nothing when collectionIds is empty or missing', async () => {
    const fields = await body();

    const empty = await api.inject({ method: 'POST', url, payload: { ...fields, collectionIds: [] } });
    const missing = await api.inject({ method: 'POST', url, payload: fields });

    expect(empty.statusCode).toBe(400);
    expect(empty.json()).toMatchObject({
      code: 'VALIDATION_ERROR',
      issues: [{ path: '/collectionIds', message: 'Pick at least one collection' }],
    });
    expect(missing.statusCode).toBe(400);
    expect(await prisma.entry.count()).toBe(0);
  });

  it('returns 400 and saves nothing when a collection is of another section or does not exist', async () => {
    const owned = await defaultCollectionId(section);
    const otherSection: Section = section === 'BOOKS' ? 'LEGO' : 'BOOKS';
    const elsewhere = await defaultCollectionId(otherSection);
    const fields = await body();

    const misfit = await api.inject({ method: 'POST', url, payload: { ...fields, collectionIds: [owned, elsewhere] } });
    const unknown = await api.inject({ method: 'POST', url, payload: { ...fields, collectionIds: [MISSING_ID] } });

    expect(misfit.statusCode).toBe(400);
    expect(misfit.json()).toMatchObject({
      code: 'VALIDATION_ERROR',
      message: `Collection ${elsewhere} is not a collection of the ${SECTION_NAMES[section]} section`,
    });
    expect(unknown.statusCode).toBe(400);
    expect(await prisma.entry.count()).toBe(0);
    expect(await prisma.collectionItem.count()).toBe(0);
  });

  it('returns 400 when a patch sends collectionIds: copies change through collection items', async () => {
    const owned = await defaultCollectionId(section);
    const created = await api.inject({ method: 'POST', url, payload: { ...(await body()), collectionIds: [owned] } });

    const response = await api.inject({
      method: 'PATCH',
      url: `${url}/${created.json<CreatedBody>().id}`,
      payload: { collectionIds: [owned] },
    });

    expect(response.statusCode).toBe(400);
  });
});
