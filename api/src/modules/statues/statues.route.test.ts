// The Statues section's catalogue (issue #61): the first section built from the shared entry pieces.
import { buildApp, type App } from '../../app.ts';
import { resetTestDb } from '../../testDb.ts';
import {
  createCategory,
  createCollection,
  defaultCollectionId,
  createFunko,
  createItem,
  createMaker,
  createScale,
  createStatue,
  createTag,
  makeImage,
  type SignedInClient,
  signIn,
  toFormData,
} from '../../testFixtures.ts';

const URL = '/statues';
const MISSING_ID = 999;

type NamedBody = { id: number; name: string } | null;

type StatueBody = {
  id: number;
  name: string;
  category: NamedBody;
  maker: NamedBody;
  scale: NamedBody;
  collections: { id: number; name: string }[];
  primaryImage: { smallUrl: string } | null;
};

type ListBody = { data: StatueBody[]; totalResultNumber: number };

let app: App;
let api: SignedInClient;
// The section's Owned, where every created entry puts its first copy.
let ownedId: number;

beforeAll(async () => {
  app = await buildApp();
});

afterAll(async () => {
  await app.close();
});

beforeEach(async () => {
  await resetTestDb();
  api = await signIn(app);
  ownedId = await defaultCollectionId('STATUES');
});

async function listNames(query: Record<string, string>): Promise<string[]> {
  const response = await api.inject({ method: 'GET', url: URL, query });

  return response.json<ListBody>().data.map((statue) => statue.name);
}

async function seedShelf() {
  const marvel = await createCategory('Marvel', 'STATUES');
  const sideshow = await createMaker('Sideshow');
  const prime = await createMaker('Prime 1 Studio');
  const quarter = await createScale('1:4');
  const sixth = await createScale('1:6');
  const ironMan = await createStatue({
    name: 'Iron Man Mark III',
    categoryId: marvel.id,
    makerId: sideshow.id,
    scaleId: quarter.id,
  });
  const batman = await createStatue({ name: 'Batman', makerId: prime.id, scaleId: sixth.id });
  const groot = await createStatue({ name: 'Groot' });
  const owned = await createCollection({ name: 'Owned', section: 'STATUES' });
  const shelf = await createTag('Shelf 2', 'STATUES');

  await createItem(owned.id, ironMan.id, { tagIds: [shelf.id] });

  return { marvel, sideshow, prime, quarter, sixth, ironMan, batman, groot, owned, shelf };
}

describe('POST /statues', () => {
  it('creates a statue when only the name and a collection are sent', async () => {
    const response = await api.inject({
      method: 'POST',
      url: URL,
      payload: { collectionIds: [ownedId], name: 'Groot' },
    });

    expect(response.statusCode).toBe(201);
    expect(response.json<StatueBody>()).toMatchObject({
      name: 'Groot',
      category: null,
      maker: null,
      scale: null,
      collections: [{ id: ownedId, name: 'Owned' }],
      primaryImage: null,
    });
  });

  it('creates a statue when its category, maker and scale are sent', async () => {
    const marvel = await createCategory('Marvel', 'STATUES');
    const sideshow = await createMaker('Sideshow');
    const quarter = await createScale('1:4');

    const response = await api.inject({
      method: 'POST',
      url: URL,
      payload: {
        collectionIds: [ownedId],
        name: 'Iron Man',
        categoryId: marvel.id,
        makerId: sideshow.id,
        scaleId: quarter.id,
      },
    });

    expect(response.statusCode).toBe(201);
    expect(response.json<StatueBody>()).toMatchObject({
      category: { id: marvel.id, name: 'Marvel' },
      maker: { id: sideshow.id, name: 'Sideshow' },
      scale: { id: quarter.id, name: '1:4' },
    });
  });

  it('returns 400 when the name is missing', async () => {
    const response = await api.inject({ method: 'POST', url: URL, payload: {} });

    expect(response.statusCode).toBe(400);
    expect(response.json()).toMatchObject({ code: 'VALIDATION_ERROR' });
  });

  it('returns 400 when the category is a Funko one', async () => {
    const funkoCategory = await createCategory('Pop! Marvel');

    const response = await api.inject({
      method: 'POST',
      url: URL,
      payload: { collectionIds: [ownedId], name: 'Iron Man', categoryId: funkoCategory.id },
    });

    expect(response.statusCode).toBe(400);
    expect(response.json<{ message: string }>().message).toContain('Category');
  });

  it('returns 400 when the maker does not exist', async () => {
    const response = await api.inject({
      method: 'POST',
      url: URL,
      payload: { collectionIds: [ownedId], name: 'Groot', makerId: MISSING_ID },
    });

    expect(response.statusCode).toBe(400);
    expect(response.json<{ message: string }>().message).toContain('Maker');
  });
});

describe('GET /statues', () => {
  it('lists only the statues, by name with their collections, when funkos exist too', async () => {
    const { owned } = await seedShelf();
    await createFunko({ name: 'Aaron' });

    const response = await api.inject({ method: 'GET', url: URL });

    const body = response.json<ListBody>();
    expect(body.data.map((statue) => statue.name)).toEqual(['Batman', 'Groot', 'Iron Man Mark III']);
    expect(body.totalResultNumber).toBe(3);
    expect(body.data[2]?.collections).toEqual([{ id: owned.id, name: 'Owned' }]);
  });

  it('finds a statue when q matches its name, category, maker, scale, collection or tag', async () => {
    await seedShelf();

    expect(await listNames({ q: 'batm' })).toEqual(['Batman']);
    expect(await listNames({ q: 'marvel' })).toEqual(['Iron Man Mark III']);
    expect(await listNames({ q: 'prime' })).toEqual(['Batman']);
    expect(await listNames({ q: '1:4' })).toEqual(['Iron Man Mark III']);
    expect(await listNames({ q: 'owned' })).toEqual(['Iron Man Mark III']);
    expect(await listNames({ q: 'shelf' })).toEqual(['Iron Man Mark III']);
  });

  it('keeps only the matching statues when a category, collection, tag, maker or scale is given', async () => {
    const { marvel, owned, shelf, prime, sixth } = await seedShelf();

    expect(await listNames({ categoryId: String(marvel.id) })).toEqual(['Iron Man Mark III']);
    expect(await listNames({ collectionId: String(owned.id) })).toEqual(['Iron Man Mark III']);
    expect(await listNames({ tagId: String(shelf.id) })).toEqual(['Iron Man Mark III']);
    expect(await listNames({ makerId: String(prime.id) })).toEqual(['Batman']);
    expect(await listNames({ scaleId: String(sixth.id) })).toEqual(['Batman']);
  });

  it('returns 400 with VALIDATION_ERROR when the sort field is not one a statue list knows', async () => {
    const response = await api.inject({ method: 'GET', url: URL, query: { sorting_fields: 'NUMBER' } });

    expect(response.statusCode).toBe(400);
    expect(response.json()).toMatchObject({ code: 'VALIDATION_ERROR' });
  });

  it('returns 400 with VALIDATION_ERROR when a filter id is not a number', async () => {
    const response = await api.inject({ method: 'GET', url: URL, query: { makerId: 'abc' } });

    expect(response.statusCode).toBe(400);
  });

  it('lists the newest first when sorted by CREATION_DATE DESC', async () => {
    await seedShelf();

    expect(await listNames({ sorting_fields: 'CREATION_DATE', direction: 'DESC' })).toEqual([
      'Groot',
      'Batman',
      'Iron Man Mark III',
    ]);
  });
});

describe('GET /statues/:statueId', () => {
  it('returns the statue with its images when it has one', async () => {
    const { groot } = await seedShelf();
    await api.inject({
      method: 'POST',
      url: `/entries/${groot.id}/images`,
      payload: toFormData([{ buffer: await makeImage() }]),
    });

    const response = await api.inject({ method: 'GET', url: `${URL}/${groot.id}` });

    expect(response.statusCode).toBe(200);
    const body = response.json<StatueBody & { images: { url: string }[] }>();
    expect(body.images).toHaveLength(1);
    expect(body.primaryImage?.smallUrl).toContain(`/uploads/funkos/${groot.id}/`);
  });

  it('returns 404 when the id is a funko’s', async () => {
    const funko = await createFunko();

    const response = await api.inject({ method: 'GET', url: `${URL}/${funko.id}` });

    expect(response.statusCode).toBe(404);
  });
});

describe('PATCH /statues/:statueId', () => {
  it('changes the name and maker, and clears the scale, when they are sent or null', async () => {
    const { ironMan, prime } = await seedShelf();

    const response = await api.inject({
      method: 'PATCH',
      url: `${URL}/${ironMan.id}`,
      payload: { name: 'Iron Man Mk III', makerId: prime.id, scaleId: null },
    });

    expect(response.statusCode).toBe(200);
    expect(response.json<StatueBody>()).toMatchObject({
      name: 'Iron Man Mk III',
      maker: { id: prime.id, name: 'Prime 1 Studio' },
      scale: null,
      category: { name: 'Marvel' },
    });
  });

  it('returns 400 with VALIDATION_ERROR when the name is emptied', async () => {
    const { groot } = await seedShelf();

    const response = await api.inject({ method: 'PATCH', url: `${URL}/${groot.id}`, payload: { name: '  ' } });

    expect(response.statusCode).toBe(400);
    expect(response.json()).toMatchObject({ code: 'VALIDATION_ERROR' });
  });

  it('returns 400 when the scale is a Books one', async () => {
    const { groot } = await seedShelf();
    const booksScale = await createScale('Pocket', 'BOOKS');

    const response = await api.inject({
      method: 'PATCH',
      url: `${URL}/${groot.id}`,
      payload: { scaleId: booksScale.id },
    });

    expect(response.statusCode).toBe(400);
    expect(response.json<{ message: string }>().message).toContain('Scale');
  });

  it('returns 404 when it does not exist', async () => {
    const response = await api.inject({ method: 'PATCH', url: `${URL}/${MISSING_ID}`, payload: { name: 'X' } });

    expect(response.statusCode).toBe(404);
  });
});

describe('DELETE /statues/:statueId', () => {
  it('returns 409 IN_COLLECTIONS when it sits in a collection, and deletes it when force=true', async () => {
    const { ironMan } = await seedShelf();

    const refused = await api.inject({ method: 'DELETE', url: `${URL}/${ironMan.id}` });
    const forced = await api.inject({ method: 'DELETE', url: `${URL}/${ironMan.id}`, query: { force: 'true' } });

    expect(refused.statusCode).toBe(409);
    expect(refused.json<{ code: string }>().code).toBe('IN_COLLECTIONS');
    expect(refused.json<{ message: string }>().message).toContain('The statue is in "Owned"');
    expect(forced.statusCode).toBe(204);
    expect((await api.inject({ method: 'GET', url: `${URL}/${ironMan.id}` })).statusCode).toBe(404);
  });

  it('returns 404 and keeps the funko when the id is a funko’s', async () => {
    const funko = await createFunko();

    const response = await api.inject({ method: 'DELETE', url: `${URL}/${funko.id}` });

    expect(response.statusCode).toBe(404);
    expect((await api.inject({ method: 'GET', url: `/funkos/${funko.id}` })).statusCode).toBe(200);
  });
});

describe('/statues/:statueId with bad input', () => {
  it.each([
    { method: 'GET' as const },
    { method: 'PATCH' as const, payload: { name: 'X' } },
    { method: 'DELETE' as const },
  ])(
    'returns 400 with VALIDATION_ERROR when $method gets a statue id that is not a number',
    async ({ method, payload }) => {
      const response = await api.inject({ method, url: `${URL}/abc`, payload });

      expect(response.statusCode).toBe(400);
      expect(response.json()).toMatchObject({ code: 'VALIDATION_ERROR' });
    },
  );

  it('returns 400 with VALIDATION_ERROR when force is neither true nor false', async () => {
    const response = await api.inject({ method: 'DELETE', url: `${URL}/${MISSING_ID}`, query: { force: 'yes' } });

    expect(response.statusCode).toBe(400);
    expect(response.json()).toMatchObject({ code: 'VALIDATION_ERROR' });
  });
});
