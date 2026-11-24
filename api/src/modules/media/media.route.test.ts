// The Media section's catalogue (issue #63): titles, built from the shared entry pieces like Statues.
import { buildApp, type App } from '../../app.ts';
import { resetTestDb } from '../../testDb.ts';
import {
  createCategory,
  createCollection,
  defaultCollectionId,
  createFunko,
  createItem,
  createMediaTitle,
  createPlatform,
  createTag,
  makeImage,
  type SignedInClient,
  signIn,
  toFormData,
} from '../../testFixtures.ts';

const URL = '/media';
const MISSING_ID = 999;

type NamedBody = { id: number; name: string } | null;

type TitleBody = {
  id: number;
  name: string;
  category: NamedBody;
  type: string | null;
  format: string | null;
  platform: NamedBody;
  year: number | null;
  collections: { id: number; name: string }[];
  primaryImage: { smallUrl: string } | null;
};

type ListBody = { data: TitleBody[]; totalResultNumber: number };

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
  ownedId = await defaultCollectionId('MEDIA');
});

async function listNames(query: Record<string, string>): Promise<string[]> {
  const response = await api.inject({ method: 'GET', url: URL, query });

  return response.json<ListBody>().data.map((title) => title.name);
}

async function seedShelf() {
  const sciFi = await createCategory('Sci-fi', 'MEDIA');
  const playStation = await createPlatform('PlayStation 5');
  const switchConsole = await createPlatform('Switch');
  const alien = await createMediaTitle({
    name: 'Alien',
    categoryId: sciFi.id,
    type: 'MOVIE',
    format: 'UHD_4K',
    year: 1979,
  });
  const zelda = await createMediaTitle({
    name: 'Zelda: Tears of the Kingdom',
    type: 'GAME',
    format: 'CARTRIDGE',
    platformId: switchConsole.id,
    year: 2023,
  });
  const abbeyRoad = await createMediaTitle({ name: 'Abbey Road', type: 'MUSIC', format: 'VINYL', year: 1969 });
  const owned = await createCollection({ name: 'Owned', section: 'MEDIA' });
  const shelf = await createTag('Shelf 1', 'MEDIA');

  await createItem(owned.id, alien.id, { tagIds: [shelf.id] });

  return { sciFi, playStation, switchConsole, alien, zelda, abbeyRoad, owned, shelf };
}

describe('POST /media', () => {
  it('creates a title when only the name and a collection are sent', async () => {
    const response = await api.inject({
      method: 'POST',
      url: URL,
      payload: { collectionIds: [ownedId], name: 'Alien' },
    });

    expect(response.statusCode).toBe(201);
    expect(response.json<TitleBody>()).toMatchObject({
      name: 'Alien',
      category: null,
      type: null,
      format: null,
      platform: null,
      year: null,
      collections: [{ id: ownedId, name: 'Owned' }],
      primaryImage: null,
    });
  });

  it('creates a title when its category, type, format, platform and year are sent', async () => {
    const games = await createCategory('Adventure', 'MEDIA');
    const switchConsole = await createPlatform('Switch');

    const response = await api.inject({
      method: 'POST',
      url: URL,
      payload: {
        collectionIds: [ownedId],
        name: 'Zelda',
        categoryId: games.id,
        type: 'GAME',
        format: 'CARTRIDGE',
        platformId: switchConsole.id,
        year: 2023,
      },
    });

    expect(response.statusCode).toBe(201);
    expect(response.json<TitleBody>()).toMatchObject({
      category: { id: games.id, name: 'Adventure' },
      type: 'GAME',
      format: 'CARTRIDGE',
      platform: { id: switchConsole.id, name: 'Switch' },
      year: 2023,
    });
  });

  it('returns 400 when the name is missing', async () => {
    const response = await api.inject({ method: 'POST', url: URL, payload: {} });

    expect(response.statusCode).toBe(400);
    expect(response.json()).toMatchObject({ code: 'VALIDATION_ERROR' });
  });

  it('returns 400 when the type or format is not one of the fixed values', async () => {
    const badType = await api.inject({
      method: 'POST',
      url: URL,
      payload: { collectionIds: [ownedId], name: 'Alien', type: 'BOOK' },
    });
    const badFormat = await api.inject({
      method: 'POST',
      url: URL,
      payload: { collectionIds: [ownedId], name: 'Alien', format: 'VHS' },
    });

    expect(badType.statusCode).toBe(400);
    expect(badFormat.statusCode).toBe(400);
  });

  it('returns 400 when the year is out of range or not a whole number', async () => {
    const tooOld = await api.inject({
      method: 'POST',
      url: URL,
      payload: { collectionIds: [ownedId], name: 'Alien', year: 1700 },
    });
    const tooNew = await api.inject({
      method: 'POST',
      url: URL,
      payload: { collectionIds: [ownedId], name: 'Alien', year: 3000 },
    });
    const fraction = await api.inject({
      method: 'POST',
      url: URL,
      payload: { collectionIds: [ownedId], name: 'Alien', year: 1979.5 },
    });

    expect(tooOld.statusCode).toBe(400);
    expect(tooNew.statusCode).toBe(400);
    expect(fraction.statusCode).toBe(400);
  });

  it('returns 400 when the category is a Funko one', async () => {
    const funkoCategory = await createCategory('Pop! Movies');

    const response = await api.inject({
      method: 'POST',
      url: URL,
      payload: { collectionIds: [ownedId], name: 'Alien', categoryId: funkoCategory.id },
    });

    expect(response.statusCode).toBe(400);
    expect(response.json<{ message: string }>().message).toContain('Category');
  });

  it('returns 400 when the platform does not exist', async () => {
    const response = await api.inject({
      method: 'POST',
      url: URL,
      payload: { collectionIds: [ownedId], name: 'Zelda', platformId: MISSING_ID },
    });

    expect(response.statusCode).toBe(400);
    expect(response.json<{ message: string }>().message).toContain('Platform');
  });
});

describe('GET /media', () => {
  it('lists only the titles, by name with their collections, when funkos exist too', async () => {
    const { owned } = await seedShelf();
    await createFunko({ name: 'Aaron' });

    const response = await api.inject({ method: 'GET', url: URL });

    const body = response.json<ListBody>();
    expect(body.data.map((title) => title.name)).toEqual(['Abbey Road', 'Alien', 'Zelda: Tears of the Kingdom']);
    expect(body.totalResultNumber).toBe(3);
    expect(body.data[1]?.collections).toEqual([{ id: owned.id, name: 'Owned' }]);
  });

  it('finds a title when q matches its name, category, platform, collection or tag', async () => {
    await seedShelf();

    expect(await listNames({ q: 'abbey' })).toEqual(['Abbey Road']);
    expect(await listNames({ q: 'sci-fi' })).toEqual(['Alien']);
    expect(await listNames({ q: 'switch' })).toEqual(['Zelda: Tears of the Kingdom']);
    expect(await listNames({ q: 'owned' })).toEqual(['Alien']);
    expect(await listNames({ q: 'shelf' })).toEqual(['Alien']);
  });

  it('keeps only the matching titles when a category, collection, tag, type, format or platform is given', async () => {
    const { sciFi, owned, shelf, switchConsole } = await seedShelf();

    expect(await listNames({ categoryId: String(sciFi.id) })).toEqual(['Alien']);
    expect(await listNames({ collectionId: String(owned.id) })).toEqual(['Alien']);
    expect(await listNames({ tagId: String(shelf.id) })).toEqual(['Alien']);
    expect(await listNames({ type: 'GAME,MUSIC' })).toEqual(['Abbey Road', 'Zelda: Tears of the Kingdom']);
    expect(await listNames({ format: 'UHD_4K' })).toEqual(['Alien']);
    expect(await listNames({ platformId: String(switchConsole.id) })).toEqual(['Zelda: Tears of the Kingdom']);
  });

  it('puts titles with no year last when sorted by YEAR', async () => {
    await seedShelf();
    await createMediaTitle({ name: 'Undated' });

    expect(await listNames({ sorting_fields: 'YEAR' })).toEqual([
      'Abbey Road',
      'Alien',
      'Zelda: Tears of the Kingdom',
      'Undated',
    ]);
    expect(await listNames({ sorting_fields: 'YEAR', direction: 'DESC' })).toEqual([
      'Zelda: Tears of the Kingdom',
      'Alien',
      'Abbey Road',
      'Undated',
    ]);
  });

  it('lists the newest first when sorted by CREATION_DATE DESC', async () => {
    await seedShelf();

    expect(await listNames({ sorting_fields: 'CREATION_DATE', direction: 'DESC' })).toEqual([
      'Abbey Road',
      'Zelda: Tears of the Kingdom',
      'Alien',
    ]);
  });

  it('returns 400 with VALIDATION_ERROR when the sort field is not one a title list knows', async () => {
    const response = await api.inject({ method: 'GET', url: URL, query: { sorting_fields: 'NUMBER' } });

    expect(response.statusCode).toBe(400);
    expect(response.json()).toMatchObject({ code: 'VALIDATION_ERROR' });
  });

  it('returns 400 with VALIDATION_ERROR when a type filter is not a media type', async () => {
    const response = await api.inject({ method: 'GET', url: URL, query: { type: 'MOVIE,BOOK' } });

    expect(response.statusCode).toBe(400);
    expect(response.json()).toMatchObject({ code: 'VALIDATION_ERROR' });
  });

  it('returns 400 with VALIDATION_ERROR when a platform id is not a number', async () => {
    const response = await api.inject({ method: 'GET', url: URL, query: { platformId: 'abc' } });

    expect(response.statusCode).toBe(400);
  });
});

describe('GET /media/:titleId', () => {
  it('returns the title with its images when it has one', async () => {
    const { abbeyRoad } = await seedShelf();
    await api.inject({
      method: 'POST',
      url: `/entries/${abbeyRoad.id}/images`,
      payload: toFormData([{ buffer: await makeImage() }]),
    });

    const response = await api.inject({ method: 'GET', url: `${URL}/${abbeyRoad.id}` });

    expect(response.statusCode).toBe(200);
    const body = response.json<TitleBody & { images: { url: string }[] }>();
    expect(body.images).toHaveLength(1);
    expect(body.primaryImage?.smallUrl).toContain(`/uploads/funkos/${abbeyRoad.id}/`);
  });

  it('returns 404 when the id is a funko’s', async () => {
    const funko = await createFunko();

    const response = await api.inject({ method: 'GET', url: `${URL}/${funko.id}` });

    expect(response.statusCode).toBe(404);
  });
});

describe('PATCH /media/:titleId', () => {
  it('changes the name, format and year, and clears the type, when they are sent or null', async () => {
    const { alien } = await seedShelf();

    const response = await api.inject({
      method: 'PATCH',
      url: `${URL}/${alien.id}`,
      payload: { name: 'Alien (Director’s Cut)', format: 'BLU_RAY', year: 2003, type: null },
    });

    expect(response.statusCode).toBe(200);
    expect(response.json<TitleBody>()).toMatchObject({
      name: 'Alien (Director’s Cut)',
      format: 'BLU_RAY',
      year: 2003,
      type: null,
      category: { name: 'Sci-fi' },
    });
  });

  it('returns 400 with VALIDATION_ERROR when the name is emptied', async () => {
    const { alien } = await seedShelf();

    const response = await api.inject({ method: 'PATCH', url: `${URL}/${alien.id}`, payload: { name: '  ' } });

    expect(response.statusCode).toBe(400);
    expect(response.json()).toMatchObject({ code: 'VALIDATION_ERROR' });
  });

  it('returns 400 when the platform is a Statues one', async () => {
    const { zelda } = await seedShelf();
    const statuesPlatform = await createPlatform('Plinth', 'STATUES');

    const response = await api.inject({
      method: 'PATCH',
      url: `${URL}/${zelda.id}`,
      payload: { platformId: statuesPlatform.id },
    });

    expect(response.statusCode).toBe(400);
    expect(response.json<{ message: string }>().message).toContain('Platform');
  });

  it('returns 404 when it does not exist', async () => {
    const response = await api.inject({ method: 'PATCH', url: `${URL}/${MISSING_ID}`, payload: { name: 'X' } });

    expect(response.statusCode).toBe(404);
  });
});

describe('DELETE /media/:titleId', () => {
  it('returns 409 IN_COLLECTIONS when it sits in a collection, and deletes it when force=true', async () => {
    const { alien } = await seedShelf();

    const refused = await api.inject({ method: 'DELETE', url: `${URL}/${alien.id}` });
    const forced = await api.inject({ method: 'DELETE', url: `${URL}/${alien.id}`, query: { force: 'true' } });

    expect(refused.statusCode).toBe(409);
    expect(refused.json<{ code: string }>().code).toBe('IN_COLLECTIONS');
    expect(refused.json<{ message: string }>().message).toContain('The title is in "Owned"');
    expect(forced.statusCode).toBe(204);
    expect((await api.inject({ method: 'GET', url: `${URL}/${alien.id}` })).statusCode).toBe(404);
  });

  it('returns 404 and keeps the funko when the id is a funko’s', async () => {
    const funko = await createFunko();

    const response = await api.inject({ method: 'DELETE', url: `${URL}/${funko.id}` });

    expect(response.statusCode).toBe(404);
    expect((await api.inject({ method: 'GET', url: `/funkos/${funko.id}` })).statusCode).toBe(200);
  });
});

describe('/media/:titleId with bad input', () => {
  it.each([
    { method: 'GET' as const },
    { method: 'PATCH' as const, payload: { name: 'X' } },
    { method: 'DELETE' as const },
  ])(
    'returns 400 with VALIDATION_ERROR when $method gets a title id that is not a number',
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
