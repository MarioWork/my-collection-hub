// The Lego section's catalogue (issue #64): a section built from the shared entry pieces, like Statues.
import { buildApp, type App } from '../../app.ts';
import { resetTestDb } from '../../testDb.ts';
import { legoRepository } from './lego.repository.ts';
import {
  createCategory,
  createCollection,
  defaultCollectionId,
  createFunko,
  createItem,
  createLegoSet,
  createTag,
  makeImage,
  type SignedInClient,
  signIn,
  toFormData,
} from '../../testFixtures.ts';

const URL = '/lego';
const MISSING_ID = 999;

type NamedBody = { id: number; name: string } | null;

type LegoSetBody = {
  id: number;
  name: string;
  category: NamedBody;
  setNumber: string | null;
  pieceCount: number | null;
  year: number | null;
  collections: { id: number; name: string }[];
  primaryImage: { smallUrl: string } | null;
};

type ListBody = { data: LegoSetBody[]; totalResultNumber: number };

type ErrorBody = { code: string; message: string; existingId?: number };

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
  ownedId = await defaultCollectionId('LEGO');
});

async function listNames(query: Record<string, string>): Promise<string[]> {
  const response = await api.inject({ method: 'GET', url: URL, query });

  return response.json<ListBody>().data.map((legoSet) => legoSet.name);
}

async function seedShelf() {
  const starWars = await createCategory('Star Wars', 'LEGO');
  const falcon = await createLegoSet({
    name: 'Millennium Falcon',
    categoryId: starWars.id,
    setNumber: '75192',
    pieceCount: 7541,
    year: 2017,
  });
  const camaro = await createLegoSet({ name: 'Chevrolet Camaro Z28', setNumber: '10304', year: 2022 });
  const bonsai = await createLegoSet({ name: 'Bonsai Tree' });
  const owned = await createCollection({ name: 'Owned', section: 'LEGO' });
  const shelf = await createTag('Shelf 2', 'LEGO');

  await createItem(owned.id, falcon.id, { tagIds: [shelf.id] });

  return { starWars, falcon, camaro, bonsai, owned, shelf };
}

describe('POST /lego', () => {
  it('creates a set when only the name and a collection are sent', async () => {
    const response = await api.inject({
      method: 'POST',
      url: URL,
      payload: { collectionIds: [ownedId], name: 'Bonsai Tree' },
    });

    expect(response.statusCode).toBe(201);
    expect(response.json<LegoSetBody>()).toMatchObject({
      name: 'Bonsai Tree',
      category: null,
      setNumber: null,
      pieceCount: null,
      year: null,
      collections: [{ id: ownedId, name: 'Owned' }],
      primaryImage: null,
    });
  });

  it('creates a set when its theme, set number, piece count and year are sent', async () => {
    const starWars = await createCategory('Star Wars', 'LEGO');

    const response = await api.inject({
      method: 'POST',
      url: URL,
      payload: {
        collectionIds: [ownedId],
        name: 'Millennium Falcon',
        categoryId: starWars.id,
        setNumber: ' 10294-1 ',
        pieceCount: 7541,
        year: 2017,
      },
    });

    expect(response.statusCode).toBe(201);
    expect(response.json<LegoSetBody>()).toMatchObject({
      category: { id: starWars.id, name: 'Star Wars' },
      setNumber: '10294-1',
      pieceCount: 7541,
      year: 2017,
    });
  });

  it('returns 409 naming the set number when another set already has it', async () => {
    const { falcon } = await seedShelf();

    const response = await api.inject({
      method: 'POST',
      url: URL,
      payload: { collectionIds: [ownedId], name: 'Falcon again', setNumber: '75192' },
    });

    expect(response.statusCode).toBe(409);
    expect(response.json<ErrorBody>()).toMatchObject({
      code: 'CONFLICT',
      message: 'Another set already has the set number 75192',
      existingId: falcon.id,
    });
  });

  it('returns the same 409 in words when the set number is taken between the check and the save', async () => {
    const { falcon } = await seedShelf();
    // Another save took the set number after this one looked: the check sees it free, the unique index refuses it.
    vi.spyOn(legoRepository, 'findIdBySetNumber').mockResolvedValueOnce(undefined);

    const response = await api.inject({
      method: 'POST',
      url: URL,
      payload: { collectionIds: [ownedId], name: 'Falcon again', setNumber: '75192' },
    });

    expect(response.statusCode).toBe(409);
    expect(response.json<ErrorBody>()).toMatchObject({
      message: 'Another set already has the set number 75192',
      existingId: falcon.id,
    });
  });

  it('creates several sets when none has a set number', async () => {
    await api.inject({ method: 'POST', url: URL, payload: { collectionIds: [ownedId], name: 'First' } });

    const response = await api.inject({
      method: 'POST',
      url: URL,
      payload: { collectionIds: [ownedId], name: 'Second', setNumber: null },
    });

    expect(response.statusCode).toBe(201);
  });

  it('returns 400 when the name is missing', async () => {
    const response = await api.inject({ method: 'POST', url: URL, payload: {} });

    expect(response.statusCode).toBe(400);
    expect(response.json()).toMatchObject({ code: 'VALIDATION_ERROR' });
  });

  it('returns 400 when the piece count is not positive or the year is out of range', async () => {
    const noPieces = await api.inject({
      method: 'POST',
      url: URL,
      payload: { collectionIds: [ownedId], name: 'X', pieceCount: 0 },
    });
    const tooOld = await api.inject({
      method: 'POST',
      url: URL,
      payload: { collectionIds: [ownedId], name: 'X', year: 1900 },
    });
    const emptyNumber = await api.inject({
      method: 'POST',
      url: URL,
      payload: { collectionIds: [ownedId], name: 'X', setNumber: '  ' },
    });

    expect(noPieces.statusCode).toBe(400);
    expect(tooOld.statusCode).toBe(400);
    expect(emptyNumber.statusCode).toBe(400);
  });

  it('returns 400 when the category is a Funko one', async () => {
    const funkoCategory = await createCategory('Pop! Marvel');

    const response = await api.inject({
      method: 'POST',
      url: URL,
      payload: { collectionIds: [ownedId], name: 'X', categoryId: funkoCategory.id },
    });

    expect(response.statusCode).toBe(400);
    expect(response.json<ErrorBody>().message).toContain('Category');
  });
});

describe('GET /lego', () => {
  it('lists only the sets, by name with their collections, when funkos exist too', async () => {
    const { owned } = await seedShelf();
    await createFunko({ name: 'Aaron' });

    const response = await api.inject({ method: 'GET', url: URL });

    const body = response.json<ListBody>();
    expect(body.data.map((legoSet) => legoSet.name)).toEqual([
      'Bonsai Tree',
      'Chevrolet Camaro Z28',
      'Millennium Falcon',
    ]);
    expect(body.totalResultNumber).toBe(3);
    expect(body.data[2]?.collections).toEqual([{ id: owned.id, name: 'Owned' }]);
  });

  it('finds a set when q matches its name, theme, set number, collection or tag', async () => {
    await seedShelf();

    expect(await listNames({ q: 'bons' })).toEqual(['Bonsai Tree']);
    expect(await listNames({ q: 'star wars' })).toEqual(['Millennium Falcon']);
    expect(await listNames({ q: '10304' })).toEqual(['Chevrolet Camaro Z28']);
    expect(await listNames({ q: 'owned' })).toEqual(['Millennium Falcon']);
    expect(await listNames({ q: 'shelf' })).toEqual(['Millennium Falcon']);
  });

  it('keeps only the matching sets when a category, collection or tag is given', async () => {
    const { starWars, owned, shelf } = await seedShelf();

    expect(await listNames({ categoryId: String(starWars.id) })).toEqual(['Millennium Falcon']);
    expect(await listNames({ collectionId: String(owned.id) })).toEqual(['Millennium Falcon']);
    expect(await listNames({ tagId: String(shelf.id) })).toEqual(['Millennium Falcon']);
  });

  it('puts sets without the value last when sorted by SET_NUMBER or YEAR', async () => {
    await seedShelf();

    expect(await listNames({ sorting_fields: 'SET_NUMBER' })).toEqual([
      'Chevrolet Camaro Z28',
      'Millennium Falcon',
      'Bonsai Tree',
    ]);
    expect(await listNames({ sorting_fields: 'YEAR', direction: 'DESC' })).toEqual([
      'Chevrolet Camaro Z28',
      'Millennium Falcon',
      'Bonsai Tree',
    ]);
  });

  it('lists the newest first when sorted by CREATION_DATE DESC', async () => {
    await seedShelf();

    expect(await listNames({ sorting_fields: 'CREATION_DATE', direction: 'DESC' })).toEqual([
      'Bonsai Tree',
      'Chevrolet Camaro Z28',
      'Millennium Falcon',
    ]);
  });

  it('returns 400 with VALIDATION_ERROR when a filter id is not a number', async () => {
    const response = await api.inject({ method: 'GET', url: URL, query: { categoryId: 'abc' } });

    expect(response.statusCode).toBe(400);
    expect(response.json()).toMatchObject({ code: 'VALIDATION_ERROR' });
  });

  it('returns 400 with VALIDATION_ERROR when the sort field is not one a set list knows', async () => {
    const response = await api.inject({ method: 'GET', url: URL, query: { sorting_fields: 'NUMBER' } });

    expect(response.statusCode).toBe(400);
    expect(response.json()).toMatchObject({ code: 'VALIDATION_ERROR' });
  });
});

describe('GET /lego/:setId', () => {
  it('returns the set with its images when it has one', async () => {
    const { bonsai } = await seedShelf();
    await api.inject({
      method: 'POST',
      url: `/entries/${bonsai.id}/images`,
      payload: toFormData([{ buffer: await makeImage() }]),
    });

    const response = await api.inject({ method: 'GET', url: `${URL}/${bonsai.id}` });

    expect(response.statusCode).toBe(200);
    const body = response.json<LegoSetBody & { images: { url: string }[] }>();
    expect(body.images).toHaveLength(1);
    expect(body.primaryImage?.smallUrl).toContain(`/uploads/funkos/${bonsai.id}/`);
  });

  it('returns 404 when the id is a funko’s', async () => {
    const funko = await createFunko();

    const response = await api.inject({ method: 'GET', url: `${URL}/${funko.id}` });

    expect(response.statusCode).toBe(404);
  });
});

describe('PATCH /lego/:setId', () => {
  it('changes the name and piece count, and clears the year, when they are sent or null', async () => {
    const { falcon } = await seedShelf();

    const response = await api.inject({
      method: 'PATCH',
      url: `${URL}/${falcon.id}`,
      payload: { name: 'UCS Millennium Falcon', pieceCount: 7500, year: null },
    });

    expect(response.statusCode).toBe(200);
    expect(response.json<LegoSetBody>()).toMatchObject({
      name: 'UCS Millennium Falcon',
      setNumber: '75192',
      pieceCount: 7500,
      year: null,
      category: { name: 'Star Wars' },
    });
  });

  it('keeps its own set number when it sends it again', async () => {
    const { falcon } = await seedShelf();

    const response = await api.inject({ method: 'PATCH', url: `${URL}/${falcon.id}`, payload: { setNumber: '75192' } });

    expect(response.statusCode).toBe(200);
  });

  it('returns 409 when the set number belongs to another set', async () => {
    const { falcon, camaro } = await seedShelf();

    const response = await api.inject({ method: 'PATCH', url: `${URL}/${camaro.id}`, payload: { setNumber: '75192' } });

    expect(response.statusCode).toBe(409);
    expect(response.json<ErrorBody>()).toMatchObject({ code: 'CONFLICT', existingId: falcon.id });
  });

  it('returns 400 with VALIDATION_ERROR when the name is emptied', async () => {
    const { bonsai } = await seedShelf();

    const response = await api.inject({ method: 'PATCH', url: `${URL}/${bonsai.id}`, payload: { name: '  ' } });

    expect(response.statusCode).toBe(400);
    expect(response.json()).toMatchObject({ code: 'VALIDATION_ERROR' });
  });

  it('returns 400 when the category is a Funko one', async () => {
    const { bonsai } = await seedShelf();
    const funkoCategory = await createCategory('Pop! Movies');

    const response = await api.inject({
      method: 'PATCH',
      url: `${URL}/${bonsai.id}`,
      payload: { categoryId: funkoCategory.id },
    });

    expect(response.statusCode).toBe(400);
    expect(response.json<ErrorBody>().message).toContain('Category');
  });

  it('returns 404 when it does not exist', async () => {
    const response = await api.inject({ method: 'PATCH', url: `${URL}/${MISSING_ID}`, payload: { name: 'X' } });

    expect(response.statusCode).toBe(404);
  });
});

describe('DELETE /lego/:setId', () => {
  it('returns 409 IN_COLLECTIONS when it sits in a collection, and deletes it when force=true', async () => {
    const { falcon } = await seedShelf();

    const refused = await api.inject({ method: 'DELETE', url: `${URL}/${falcon.id}` });
    const forced = await api.inject({ method: 'DELETE', url: `${URL}/${falcon.id}`, query: { force: 'true' } });

    expect(refused.statusCode).toBe(409);
    expect(refused.json<ErrorBody>().code).toBe('IN_COLLECTIONS');
    expect(refused.json<ErrorBody>().message).toContain('The set is in "Owned"');
    expect(forced.statusCode).toBe(204);
    expect((await api.inject({ method: 'GET', url: `${URL}/${falcon.id}` })).statusCode).toBe(404);
  });

  it('lets a new set take the set number when the old set is deleted', async () => {
    const { camaro } = await seedShelf();
    await api.inject({ method: 'DELETE', url: `${URL}/${camaro.id}` });

    const response = await api.inject({
      method: 'POST',
      url: URL,
      payload: { collectionIds: [ownedId], name: 'Camaro', setNumber: '10304' },
    });

    expect(response.statusCode).toBe(201);
  });

  it('returns 404 and keeps the funko when the id is a funko’s', async () => {
    const funko = await createFunko();

    const response = await api.inject({ method: 'DELETE', url: `${URL}/${funko.id}` });

    expect(response.statusCode).toBe(404);
    expect((await api.inject({ method: 'GET', url: `/funkos/${funko.id}` })).statusCode).toBe(200);
  });
});

describe('/lego/:setId with bad input', () => {
  it.each([
    { method: 'GET' as const },
    { method: 'PATCH' as const, payload: { name: 'X' } },
    { method: 'DELETE' as const },
  ])(
    'returns 400 with VALIDATION_ERROR when $method gets a set id that is not a number',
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
