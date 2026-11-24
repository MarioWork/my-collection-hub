import { buildApp, type App } from '../../../app.ts';
import { SECTION_REQUIRED_MESSAGE } from '../../../lib/sections.ts';
import { prisma } from '../../../lib/prisma.ts';
import { resetTestDb } from '../../../testDb.ts';
import { createCollection, createFunko, createItem, type SignedInClient, signIn } from '../../../testFixtures.ts';

const URL = '/collections';
const MISSING_ID = 999;
const INVALID_ID = 'abc';

type CollectionBody = {
  id: number;
  name: string;
  isDefault: boolean;
  itemCount: number;
  totalQuantity: number;
  totalSpentCents: number;
};
type SectionCollectionBody = CollectionBody & { section: string };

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

describe('GET /collections', () => {
  it('lists collections with item count, total quantity and money spent when only the section is sent', async () => {
    const owned = await createCollection({ name: 'Owned', isDefault: true });
    await createCollection({ name: 'Wishlist' });
    await createItem(owned.id, (await createFunko()).id, { quantity: 2, purchasePriceCents: 1000 });
    await createItem(owned.id, (await createFunko()).id, { purchasePriceCents: 1550 });

    const response = await api.inject({ method: 'GET', url: URL, query: { section: 'FUNKO' } });

    expect(response.statusCode).toBe(200);
    const body = response.json<{ data: CollectionBody[] }>();
    expect(
      body.data.map(({ name, isDefault, itemCount, totalQuantity, totalSpentCents }) => [
        name,
        isDefault,
        itemCount,
        totalQuantity,
        totalSpentCents,
      ]),
    ).toEqual([
      ['Owned', true, 2, 3, 3550],
      ['Wishlist', false, 0, 0, 0],
    ]);
  });

  it('returns 400 with VALIDATION_ERROR when the page is not a positive integer', async () => {
    const response = await api.inject({ method: 'GET', url: URL, query: { section: 'FUNKO', page: '0' } });

    expect(response.statusCode).toBe(400);
    expect(response.json()).toMatchObject({ code: 'VALIDATION_ERROR' });
  });

  it('lists only the asked section, with its own Owned default and Wishlist, when section is set', async () => {
    await createCollection({ name: 'Display', section: 'LEGO' });

    const lego = await api.inject({ method: 'GET', url: URL, query: { section: 'LEGO' } });
    const funko = await api.inject({ method: 'GET', url: URL, query: { section: 'FUNKO' } });

    const legoRows = lego.json<{ data: SectionCollectionBody[] }>().data;
    expect(legoRows.map(({ name, isDefault, section }) => [name, isDefault, section])).toEqual([
      ['Display', false, 'LEGO'],
      ['Owned', true, 'LEGO'],
      ['Wishlist', false, 'LEGO'],
    ]);
    expect(funko.json<{ data: SectionCollectionBody[] }>().data.map(({ name, section }) => [name, section])).toEqual([
      ['Owned', 'FUNKO'],
      ['Wishlist', 'FUNKO'],
    ]);
  });

  it('returns 400 with VALIDATION_ERROR when the section is unknown', async () => {
    const response = await api.inject({ method: 'GET', url: URL, query: { section: 'COMICS' } });

    expect(response.statusCode).toBe(400);
    expect(response.json()).toMatchObject({ code: 'VALIDATION_ERROR' });
  });
});

describe('GET /collections/:collectionId', () => {
  it('returns the collection with its totals when it exists', async () => {
    const wishlist = await createCollection({ name: 'Wishlist' });

    const response = await api.inject({ method: 'GET', url: `${URL}/${wishlist.id}` });

    expect(response.statusCode).toBe(200);
    expect(response.json()).toMatchObject({ id: wishlist.id, name: 'Wishlist', isDefault: false, itemCount: 0 });
  });

  it('returns 400 when the id is not a positive integer', async () => {
    const response = await api.inject({ method: 'GET', url: `${URL}/${INVALID_ID}` });

    expect(response.statusCode).toBe(400);
    expect(response.json()).toMatchObject({ code: 'VALIDATION_ERROR' });
  });

  it('returns 404 when it does not exist', async () => {
    const response = await api.inject({ method: 'GET', url: `${URL}/${MISSING_ID}` });

    expect(response.statusCode).toBe(404);
    expect(response.json()).toMatchObject({ code: 'NOT_FOUND' });
  });
});

describe('POST /collections', () => {
  it('creates the collection and moves the default flag to it when isDefault is true', async () => {
    const owned = await createCollection({ name: 'Owned', isDefault: true });

    const response = await api.inject({
      method: 'POST',
      url: URL,
      payload: { section: 'FUNKO', name: 'Display', isDefault: true },
    });

    expect(response.statusCode).toBe(201);
    expect(response.json()).toMatchObject({ name: 'Display', isDefault: true, itemCount: 0 });
    const previous = await api.inject({ method: 'GET', url: `${URL}/${owned.id}` });
    expect(previous.json()).toMatchObject({ isDefault: false });
  });

  it('returns 400 when the name is empty', async () => {
    const response = await api.inject({ method: 'POST', url: URL, payload: { section: 'FUNKO', name: ' ' } });

    expect(response.statusCode).toBe(400);
    expect(response.json()).toMatchObject({ code: 'VALIDATION_ERROR', issues: [{ path: '/name' }] });
  });

  it('returns 409 when the name is taken', async () => {
    await createCollection({ name: 'Owned' });

    const response = await api.inject({ method: 'POST', url: URL, payload: { section: 'FUNKO', name: 'Owned' } });

    expect(response.statusCode).toBe(409);
  });

  it('creates the collection in the given section when the name is taken only in another one', async () => {
    const taken = await api.inject({ method: 'POST', url: URL, payload: { name: 'Owned', section: 'BOOKS' } });
    const created = await api.inject({ method: 'POST', url: URL, payload: { name: 'Signed', section: 'BOOKS' } });
    const sameNameElsewhere = await api.inject({
      method: 'POST',
      url: URL,
      payload: { name: 'Signed', section: 'MEDIA' },
    });

    expect(taken.statusCode).toBe(409);
    expect(created.statusCode).toBe(201);
    expect(created.json()).toMatchObject({ name: 'Signed', section: 'BOOKS' });
    expect(sameNameElsewhere.statusCode).toBe(201);
  });

  it('moves the default only within its section when a collection of another section becomes the default', async () => {
    const funkoOwned = await createCollection({ name: 'Owned' });

    const response = await api.inject({
      method: 'POST',
      url: URL,
      payload: { name: 'Display', section: 'STATUES', isDefault: true },
    });

    expect(response.statusCode).toBe(201);
    const stillDefault = await api.inject({ method: 'GET', url: `${URL}/${funkoOwned.id}` });
    expect(stillDefault.json()).toMatchObject({ isDefault: true });
    const statues = await api.inject({ method: 'GET', url: URL, query: { section: 'STATUES' } });
    const statuesDefaults = statues
      .json<{ data: SectionCollectionBody[] }>()
      .data.filter(({ isDefault }) => isDefault)
      .map(({ name }) => name);
    expect(statuesDefaults).toEqual(['Display']);
  });
});

describe('PATCH /collections/:collectionId', () => {
  it('moves the default to this collection when isDefault is true', async () => {
    const owned = await createCollection({ name: 'Owned', isDefault: true });
    const wishlist = await createCollection({ name: 'Wishlist' });

    const response = await api.inject({ method: 'PATCH', url: `${URL}/${wishlist.id}`, payload: { isDefault: true } });

    expect(response.statusCode).toBe(200);
    expect(response.json()).toMatchObject({ isDefault: true });
    const previous = await api.inject({ method: 'GET', url: `${URL}/${owned.id}` });
    expect(previous.json()).toMatchObject({ isDefault: false });
  });

  it('returns 409 when the new name is taken', async () => {
    await createCollection({ name: 'Owned' });
    const wishlist = await createCollection({ name: 'Wishlist' });

    const response = await api.inject({ method: 'PATCH', url: `${URL}/${wishlist.id}`, payload: { name: 'Owned' } });

    expect(response.statusCode).toBe(409);
  });

  it('returns 409 when the body unsets the default directly', async () => {
    const owned = await createCollection({ name: 'Owned', isDefault: true });

    const response = await api.inject({ method: 'PATCH', url: `${URL}/${owned.id}`, payload: { isDefault: false } });

    expect(response.statusCode).toBe(409);
  });

  it('returns 400 when the body carries an unknown key', async () => {
    const wishlist = await createCollection({ name: 'Wishlist' });

    const response = await api.inject({ method: 'PATCH', url: `${URL}/${wishlist.id}`, payload: { colour: 'red' } });

    expect(response.statusCode).toBe(400);
    expect(response.json()).toMatchObject({ code: 'VALIDATION_ERROR' });
  });

  it('returns 404 when it does not exist', async () => {
    const response = await api.inject({ method: 'PATCH', url: `${URL}/${MISSING_ID}`, payload: { name: 'x' } });

    expect(response.statusCode).toBe(404);
  });

  it('returns 400 when the body tries to change the section', async () => {
    const wishlist = await createCollection({ name: 'Wishlist' });

    const response = await api.inject({ method: 'PATCH', url: `${URL}/${wishlist.id}`, payload: { section: 'LEGO' } });

    expect(response.statusCode).toBe(400);
  });
});

describe('DELETE /collections/:collectionId', () => {
  it('removes the collection and its items and keeps the funkos when each has a copy elsewhere', async () => {
    const owned = await createCollection({ name: 'Owned' });
    const shelf = await createCollection({ name: 'Shelf 2' });
    const funko = await createFunko();
    await createItem(owned.id, funko.id);
    await createItem(shelf.id, funko.id);

    const response = await api.inject({ method: 'DELETE', url: `${URL}/${shelf.id}` });

    expect(response.statusCode).toBe(204);
    const funkoResponse = await api.inject({ method: 'GET', url: `/funkos/${funko.id}` });
    expect(funkoResponse.statusCode).toBe(200);
    expect(funkoResponse.json()).toMatchObject({ collections: [{ id: owned.id, name: 'Owned' }] });
  });

  it('returns 409 LAST_COPY naming the funkos and keeps everything when it holds their only copies', async () => {
    const shelf = await createCollection({ name: 'Shelf 2' });
    const funkos = await Promise.all(
      ['Groot', 'Luffy', 'Vecna', 'Ahsoka Tano'].map((name) => createFunko({ name, number: name })),
    );
    for (const funko of funkos) await createItem(shelf.id, funko.id);

    const response = await api.inject({ method: 'DELETE', url: `${URL}/${shelf.id}` });

    expect(response.statusCode).toBe(409);
    expect(response.json()).toEqual({
      code: 'LAST_COPY',
      message:
        'Deleting "Shelf 2" would leave 4 funkos with no copy: "Ahsoka Tano", "Groot", "Luffy" and 1 more. ' +
        'Send force=true to delete them, and their images, with the collection',
      // By name, as the message names them.
      entryIds: [3, 0, 1, 2].map((index) => funkos[index]?.id),
      entries: [3, 0, 1, 2].map((index) => ({ id: funkos[index]?.id, name: funkos[index]?.name })),
    });
    expect((await api.inject({ method: 'GET', url: `${URL}/${shelf.id}` })).statusCode).toBe(200);
  });

  it('deletes the funkos whose only copy it held, and keeps the others, when force=true', async () => {
    const owned = await createCollection({ name: 'Owned' });
    const shelf = await createCollection({ name: 'Shelf 2' });
    const onlyHere = await createFunko({ name: 'Groot' });
    const alsoOwned = await createFunko({ name: 'Luffy' });
    await createItem(shelf.id, onlyHere.id);
    await createItem(shelf.id, alsoOwned.id);
    await createItem(owned.id, alsoOwned.id);

    const response = await api.inject({ method: 'DELETE', url: `${URL}/${shelf.id}`, query: { force: 'true' } });

    expect(response.statusCode).toBe(204);
    expect((await api.inject({ method: 'GET', url: `/funkos/${onlyHere.id}` })).statusCode).toBe(404);
    expect((await api.inject({ method: 'GET', url: `/funkos/${alsoOwned.id}` })).statusCode).toBe(200);
  });

  it('never leaves the funko without a copy when its only copy is moved out while the collection is force-deleted', async () => {
    const owned = await createCollection({ name: 'Owned' });
    const shelf = await createCollection({ name: 'Shelf 2' });
    const groot = await createFunko({ name: 'Groot' });
    const item = await createItem(shelf.id, groot.id);

    const [deleted, moved] = await Promise.all([
      api.inject({ method: 'DELETE', url: `${URL}/${shelf.id}`, query: { force: 'true' } }),
      api.inject({
        method: 'POST',
        url: `${URL}/${shelf.id}/items/${item.id}/move`,
        payload: { toCollectionId: owned.id },
      }),
    ]);

    expect(deleted.statusCode).toBe(204);
    expect([200, 404]).toContain(moved.statusCode);
    const isGrootThere = (await prisma.entry.count({ where: { id: groot.id } })) > 0;
    const grootCopies = await prisma.collectionItem.count({ where: { entryId: groot.id } });
    expect(isGrootThere ? grootCopies > 0 : grootCopies === 0).toBe(true);
  });

  it.each(['Owned', 'Wishlist'])(
    'returns 409 BUILT_IN_COLLECTION and keeps %s even when renamed, empty and not the default',
    async (name) => {
      const builtIn = await createCollection({ name, section: 'STATUES' });
      await createCollection({ name: 'Shelf 2', section: 'STATUES', isDefault: true });
      await api.inject({ method: 'PATCH', url: `${URL}/${builtIn.id}`, payload: { name: 'Renamed' } });

      const response = await api.inject({
        method: 'DELETE',
        url: `${URL}/${builtIn.id}`,
        query: { force: 'true' },
      });

      expect(response.statusCode).toBe(409);
      expect(response.json()).toEqual({
        code: 'BUILT_IN_COLLECTION',
        message: '"Renamed" is built in and cannot be deleted',
      });
      expect((await api.inject({ method: 'GET', url: `${URL}/${builtIn.id}` })).json()).toMatchObject({
        isBuiltIn: true,
      });
    },
  );

  it('returns 409 when it is the default collection', async () => {
    const shelf = await createCollection({ name: 'Shelf 2', isDefault: true });

    const response = await api.inject({ method: 'DELETE', url: `${URL}/${shelf.id}` });

    expect(response.statusCode).toBe(409);
    expect(response.json()).toMatchObject({ code: 'CONFLICT', message: 'The default collection cannot be deleted' });
  });

  it('returns 400 when the id is not a positive integer', async () => {
    const response = await api.inject({ method: 'DELETE', url: `${URL}/${INVALID_ID}` });

    expect(response.statusCode).toBe(400);
  });

  it('returns 404 when it does not exist', async () => {
    const response = await api.inject({ method: 'DELETE', url: `${URL}/${MISSING_ID}` });

    expect(response.statusCode).toBe(404);
  });
});

describe('/collections without a section', () => {
  it.each([
    ['GET', '/collections', undefined],
    ['POST', '/collections', { name: 'Shelf' }],
  ] as const)('answers 400 in words when %s %s names no section', async (method, url, payload) => {
    const response = await api.inject({ method, url, payload });

    expect(response.statusCode).toBe(400);
    expect(response.json<{ issues: { message: string }[] }>().issues.map((issue) => issue.message)).toEqual([
      SECTION_REQUIRED_MESSAGE,
    ]);
  });
});
