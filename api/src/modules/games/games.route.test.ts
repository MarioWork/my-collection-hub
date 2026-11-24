// The Games section's entries (issue #128): games, split out of Media and built from the shared entry pieces.
import { buildApp, type App } from '../../app.ts';
import { resetTestDb } from '../../testDb.ts';
import {
  createCategory,
  createCollection,
  defaultCollectionId,
  createFunko,
  createGame,
  createItem,
  createPlatform,
  createTag,
  makeImage,
  type SignedInClient,
  signIn,
  toFormData,
} from '../../testFixtures.ts';

const URL = '/games';
const MISSING_ID = 999;

type NamedBody = { id: number; name: string } | null;

type GameBody = {
  id: number;
  name: string;
  category: NamedBody;
  platform: NamedBody;
  format: string | null;
  year: number | null;
  collections: { id: number; name: string }[];
  primaryImage: { smallUrl: string } | null;
};

type ListBody = { data: GameBody[]; totalResultNumber: number };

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
  ownedId = await defaultCollectionId('GAMES');
});

async function listNames(query: Record<string, string>): Promise<string[]> {
  const response = await api.inject({ method: 'GET', url: URL, query });

  return response.json<ListBody>().data.map((game) => game.name);
}

async function seedShelf() {
  const rpg = await createCategory('RPG', 'GAMES');
  const playStation = await createPlatform('PlayStation 5');
  const switchConsole = await createPlatform('Switch');
  const eldenRing = await createGame({
    name: 'Elden Ring',
    categoryId: rpg.id,
    platformId: playStation.id,
    format: 'DISC',
    year: 2022,
  });
  const zelda = await createGame({
    name: 'Zelda: Tears of the Kingdom',
    platformId: switchConsole.id,
    format: 'CARTRIDGE',
    year: 2023,
  });
  const hades = await createGame({ name: 'Hades', format: 'DIGITAL_CODE', year: 2020 });
  const owned = await createCollection({ name: 'Owned', section: 'GAMES' });
  const shelf = await createTag('Shelf 1', 'GAMES');

  await createItem(owned.id, eldenRing.id, { tagIds: [shelf.id] });

  return { rpg, playStation, switchConsole, eldenRing, zelda, hades, owned, shelf };
}

describe('POST /games', () => {
  it('creates a game when only the name and a collection are sent', async () => {
    const response = await api.inject({
      method: 'POST',
      url: URL,
      payload: { collectionIds: [ownedId], name: 'Hades' },
    });

    expect(response.statusCode).toBe(201);
    expect(response.json<GameBody>()).toMatchObject({
      name: 'Hades',
      category: null,
      platform: null,
      format: null,
      year: null,
      collections: [{ id: ownedId, name: 'Owned' }],
      primaryImage: null,
    });
  });

  it('creates a game when its genre, platform, format and year are sent', async () => {
    const adventure = await createCategory('Adventure', 'GAMES');
    const switchConsole = await createPlatform('Switch');

    const response = await api.inject({
      method: 'POST',
      url: URL,
      payload: {
        collectionIds: [ownedId],
        name: 'Zelda',
        categoryId: adventure.id,
        platformId: switchConsole.id,
        format: 'CARTRIDGE',
        year: 2023,
      },
    });

    expect(response.statusCode).toBe(201);
    expect(response.json<GameBody>()).toMatchObject({
      category: { id: adventure.id, name: 'Adventure' },
      platform: { id: switchConsole.id, name: 'Switch' },
      format: 'CARTRIDGE',
      year: 2023,
    });
  });

  it('returns 400 when the name is missing', async () => {
    const response = await api.inject({ method: 'POST', url: URL, payload: {} });

    expect(response.statusCode).toBe(400);
    expect(response.json()).toMatchObject({ code: 'VALIDATION_ERROR' });
  });

  it.each([{ format: 'VINYL' }, { type: 'GAME' }])('returns 400 when a field is not a game’s (%j)', async (field) => {
    const response = await api.inject({
      method: 'POST',
      url: URL,
      payload: { collectionIds: [ownedId], name: 'Zelda', ...field },
    });

    expect(response.statusCode).toBe(400);
  });

  it('returns 400 when the year is out of range or not a whole number', async () => {
    const tooOld = await api.inject({
      method: 'POST',
      url: URL,
      payload: { collectionIds: [ownedId], name: 'Pong', year: 1700 },
    });
    const tooNew = await api.inject({
      method: 'POST',
      url: URL,
      payload: { collectionIds: [ownedId], name: 'Pong', year: 3000 },
    });
    const fraction = await api.inject({
      method: 'POST',
      url: URL,
      payload: { collectionIds: [ownedId], name: 'Pong', year: 1972.5 },
    });

    expect(tooOld.statusCode).toBe(400);
    expect(tooNew.statusCode).toBe(400);
    expect(fraction.statusCode).toBe(400);
  });

  it('returns 400 when the genre is a Media category', async () => {
    const mediaCategory = await createCategory('Adventure', 'MEDIA');

    const response = await api.inject({
      method: 'POST',
      url: URL,
      payload: { collectionIds: [ownedId], name: 'Zelda', categoryId: mediaCategory.id },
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

  it('returns 400 when the collection is a Media one', async () => {
    const mediaOwned = await defaultCollectionId('MEDIA');

    const response = await api.inject({
      method: 'POST',
      url: URL,
      payload: { collectionIds: [mediaOwned], name: 'Zelda' },
    });

    expect(response.statusCode).toBe(400);
  });
});

describe('GET /games', () => {
  it('lists only the games, by name with their collections, when funkos exist too', async () => {
    const { owned } = await seedShelf();
    await createFunko({ name: 'Aaron' });

    const response = await api.inject({ method: 'GET', url: URL });

    const body = response.json<ListBody>();
    expect(body.data.map((game) => game.name)).toEqual(['Elden Ring', 'Hades', 'Zelda: Tears of the Kingdom']);
    expect(body.totalResultNumber).toBe(3);
    expect(body.data[0]?.collections).toEqual([{ id: owned.id, name: 'Owned' }]);
  });

  it('finds a game when q matches its name, genre, platform, collection or tag', async () => {
    await seedShelf();

    expect(await listNames({ q: 'hades' })).toEqual(['Hades']);
    expect(await listNames({ q: 'rpg' })).toEqual(['Elden Ring']);
    expect(await listNames({ q: 'switch' })).toEqual(['Zelda: Tears of the Kingdom']);
    expect(await listNames({ q: 'owned' })).toEqual(['Elden Ring']);
    expect(await listNames({ q: 'shelf' })).toEqual(['Elden Ring']);
  });

  it('keeps only the matching games when a genre, collection, tag, platform or format is given', async () => {
    const { rpg, owned, shelf, switchConsole } = await seedShelf();

    expect(await listNames({ categoryId: String(rpg.id) })).toEqual(['Elden Ring']);
    expect(await listNames({ collectionId: String(owned.id) })).toEqual(['Elden Ring']);
    expect(await listNames({ tagId: String(shelf.id) })).toEqual(['Elden Ring']);
    expect(await listNames({ platformId: String(switchConsole.id) })).toEqual(['Zelda: Tears of the Kingdom']);
    expect(await listNames({ format: 'DISC,DIGITAL_CODE' })).toEqual(['Elden Ring', 'Hades']);
  });

  it('puts games with no year last when sorted by YEAR', async () => {
    await seedShelf();
    await createGame({ name: 'Undated' });

    expect(await listNames({ sorting_fields: 'YEAR' })).toEqual([
      'Hades',
      'Elden Ring',
      'Zelda: Tears of the Kingdom',
      'Undated',
    ]);
    expect(await listNames({ sorting_fields: 'YEAR', direction: 'DESC' })).toEqual([
      'Zelda: Tears of the Kingdom',
      'Elden Ring',
      'Hades',
      'Undated',
    ]);
  });

  it('lists the newest first when sorted by CREATION_DATE DESC', async () => {
    await seedShelf();

    expect(await listNames({ sorting_fields: 'CREATION_DATE', direction: 'DESC' })).toEqual([
      'Hades',
      'Zelda: Tears of the Kingdom',
      'Elden Ring',
    ]);
  });

  it('returns 400 with VALIDATION_ERROR when the sort field is not one a game list knows', async () => {
    const response = await api.inject({ method: 'GET', url: URL, query: { sorting_fields: 'NUMBER' } });

    expect(response.statusCode).toBe(400);
    expect(response.json()).toMatchObject({ code: 'VALIDATION_ERROR' });
  });

  it('returns 400 with VALIDATION_ERROR when a format filter is not a game format', async () => {
    const response = await api.inject({ method: 'GET', url: URL, query: { format: 'DISC,VINYL' } });

    expect(response.statusCode).toBe(400);
    expect(response.json()).toMatchObject({ code: 'VALIDATION_ERROR' });
  });

  it('returns 400 with VALIDATION_ERROR when a platform id is not a number', async () => {
    const response = await api.inject({ method: 'GET', url: URL, query: { platformId: 'abc' } });

    expect(response.statusCode).toBe(400);
    expect(response.json()).toMatchObject({ code: 'VALIDATION_ERROR' });
  });
});

describe('GET /games/:gameId', () => {
  it('returns the game with its images when it has one', async () => {
    const { hades } = await seedShelf();
    await api.inject({
      method: 'POST',
      url: `/entries/${hades.id}/images`,
      payload: toFormData([{ buffer: await makeImage() }]),
    });

    const response = await api.inject({ method: 'GET', url: `${URL}/${hades.id}` });

    expect(response.statusCode).toBe(200);
    const body = response.json<GameBody & { images: { url: string }[] }>();
    expect(body.images).toHaveLength(1);
    expect(body.primaryImage?.smallUrl).toContain(`/uploads/entries/${hades.id}/`);
  });

  it('returns 404 when the id is a funko’s', async () => {
    const funko = await createFunko();

    const response = await api.inject({ method: 'GET', url: `${URL}/${funko.id}` });

    expect(response.statusCode).toBe(404);
  });
});

describe('PATCH /games/:gameId', () => {
  it('changes the name, format and year, and clears the platform, when they are sent or null', async () => {
    const { eldenRing } = await seedShelf();

    const response = await api.inject({
      method: 'PATCH',
      url: `${URL}/${eldenRing.id}`,
      payload: { name: 'Elden Ring: Shadow of the Erdtree', format: 'DIGITAL_CODE', year: 2024, platformId: null },
    });

    expect(response.statusCode).toBe(200);
    expect(response.json<GameBody>()).toMatchObject({
      name: 'Elden Ring: Shadow of the Erdtree',
      format: 'DIGITAL_CODE',
      year: 2024,
      platform: null,
      category: { name: 'RPG' },
    });
  });

  it('returns 400 with VALIDATION_ERROR when the name is emptied', async () => {
    const { eldenRing } = await seedShelf();

    const response = await api.inject({ method: 'PATCH', url: `${URL}/${eldenRing.id}`, payload: { name: '  ' } });

    expect(response.statusCode).toBe(400);
    expect(response.json()).toMatchObject({ code: 'VALIDATION_ERROR' });
  });

  it('returns 400 when the platform is another section’s', async () => {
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

describe('DELETE /games/:gameId', () => {
  it('returns 409 IN_COLLECTIONS when it sits in a collection, and deletes it when force=true', async () => {
    const { eldenRing } = await seedShelf();

    const refused = await api.inject({ method: 'DELETE', url: `${URL}/${eldenRing.id}` });
    const forced = await api.inject({ method: 'DELETE', url: `${URL}/${eldenRing.id}`, query: { force: 'true' } });

    expect(refused.statusCode).toBe(409);
    expect(refused.json<{ code: string }>().code).toBe('IN_COLLECTIONS');
    expect(refused.json<{ message: string }>().message).toContain('The game is in "Owned"');
    expect(forced.statusCode).toBe(204);
    expect((await api.inject({ method: 'GET', url: `${URL}/${eldenRing.id}` })).statusCode).toBe(404);
  });

  it('returns 404 and keeps the funko when the id is a funko’s', async () => {
    const funko = await createFunko();

    const response = await api.inject({ method: 'DELETE', url: `${URL}/${funko.id}` });

    expect(response.statusCode).toBe(404);
    expect((await api.inject({ method: 'GET', url: `/funkos/${funko.id}` })).statusCode).toBe(200);
  });
});

describe('/games/:gameId with bad input', () => {
  it.each([
    { method: 'GET' as const },
    { method: 'PATCH' as const, payload: { name: 'X' } },
    { method: 'DELETE' as const },
  ])(
    'returns 400 with VALIDATION_ERROR when $method gets a game id that is not a number',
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
