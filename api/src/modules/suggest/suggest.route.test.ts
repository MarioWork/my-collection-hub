import { buildApp, type App } from '../../app.ts';
import { resetTestDb } from '../../testDb.ts';
import {
  createAuthor,
  createBook,
  createCategory,
  createCollection,
  createFunko,
  createGame,
  createLegoSet,
  createMaker,
  createMediaTitle,
  createPlatform,
  createSeries,
  createStatue,
  createTag,
  expectSectionRequired,
  type SignedInClient,
  signIn,
} from '../../testFixtures.ts';

// The parts of the answer the tests look at.
type Body = {
  entries: { section: string; name: string }[];
  categories: { section: string; name: string }[];
  series: unknown[];
  collections: { section: string; name: string }[];
  tags: { name: string }[];
};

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

describe('GET /suggest', () => {
  it('returns the matching funkos, categories, collections and tags at once when q matches each', async () => {
    const marvel = await createCategory('Pop! Marvel');
    await createFunko({ name: 'Captain Marvel', categoryId: marvel.id });
    await createFunko({ name: 'Groot', categoryId: marvel.id });
    await createCollection({ name: 'Marvel shelf' });
    await createTag('Marvel box');
    await createTag('Box 1');

    const response = await api.inject({ method: 'GET', url: '/suggest', query: { q: 'marvel', section: 'FUNKO' } });

    expect(response.statusCode).toBe(200);
    const body = response.json<Body>();
    expect(body.entries.map(({ section, name }) => [section, name])).toEqual([
      ['FUNKO', 'Captain Marvel'],
      ['FUNKO', 'Groot'],
    ]);
    expect(body.categories.map((category) => category.name)).toEqual(['Pop! Marvel']);
    expect(body.collections.map((collection) => collection.name)).toEqual(['Marvel shelf']);
    expect(body.tags.map((tag) => tag.name)).toEqual(['Marvel box']);
  });

  it('returns the matching series and their funkos carrying their details when q matches a series name', async () => {
    const mandalorian = await createSeries('The Mandalorian');
    await createSeries('Stranger Things');
    await createFunko({ name: 'Grogu', seriesId: mandalorian.id });

    const response = await api.inject({
      method: 'GET',
      url: '/suggest',
      query: { q: 'mandalorian', section: 'FUNKO' },
    });

    const body = response.json<Body>();
    expect(body.series).toEqual([{ id: mandalorian.id, section: 'FUNKO', name: 'The Mandalorian' }]);
    expect(body.entries).toMatchObject([
      {
        section: 'FUNKO',
        name: 'Grogu',
        details: { section: 'FUNKO', series: { id: mandalorian.id, name: 'The Mandalorian' } },
      },
    ]);
  });

  it('searches every section, each result saying its own, when ?section= names several', async () => {
    await createCollection({ name: 'Marvel shelf' });
    await createCollection({ name: 'Marvel shelf', section: 'BOOKS' });
    await createCategory('Marvel', 'BOOKS');
    await createTag('Marvel box', 'LEGO');
    await createFunko({ name: 'Captain Marvel' });

    const response = await api.inject({
      method: 'GET',
      url: '/suggest',
      query: { q: 'marvel', section: 'FUNKO,BOOKS' },
    });

    expect(response.statusCode).toBe(200);
    const body = response.json<Body>();
    expect(body.entries.map(({ section, name }) => [section, name])).toEqual([['FUNKO', 'Captain Marvel']]);
    expect(body.collections.map(({ section, name }) => [section, name])).toEqual([
      ['FUNKO', 'Marvel shelf'],
      ['BOOKS', 'Marvel shelf'],
    ]);
    expect(body.categories).toEqual([expect.objectContaining({ section: 'BOOKS', name: 'Marvel' })]);
    expect(body.tags).toEqual([]);
  });

  it('leaves the funkos out when the sections do not include Funko', async () => {
    await createFunko({ name: 'Captain Marvel' });

    const response = await api.inject({ method: 'GET', url: '/suggest', query: { q: 'marvel', section: 'BOOKS' } });

    expect(response.json<Body>().entries).toEqual([]);
  });

  it('returns 400 when the section does not exist', async () => {
    const response = await api.inject({ method: 'GET', url: '/suggest', query: { q: 'marvel', section: 'COMICS' } });

    expect(response.statusCode).toBe(400);
  });

  it('returns 400 when q is missing', async () => {
    const response = await api.inject({ method: 'GET', url: '/suggest', query: { section: 'FUNKO' } });

    expect(response.statusCode).toBe(400);
  });
});

describe('GET /suggest across sections', () => {
  it("returns each section's entries section by section, in the asked order, when ?section= names several", async () => {
    await createStatue({ name: 'Iron Man Mark III' });
    await createFunko({ name: 'Iron Man' });
    await createBook({ name: 'Iron Widow' });

    const response = await api.inject({
      method: 'GET',
      url: '/suggest',
      query: { q: 'iron', section: 'BOOKS,FUNKO,STATUES' },
    });

    expect(response.json<Body>().entries.map(({ section, name }) => [section, name])).toEqual([
      ['BOOKS', 'Iron Widow'],
      ['FUNKO', 'Iron Man'],
      ['STATUES', 'Iron Man Mark III'],
    ]);
  });

  it('returns a statue with its maker and scale when q matches its maker', async () => {
    const sideshow = await createMaker('Sideshow');
    await createStatue({ name: 'Darth Vader', makerId: sideshow.id });

    const response = await api.inject({ method: 'GET', url: '/suggest', query: { q: 'sideshow', section: 'STATUES' } });

    expect(response.json<Body>().entries).toMatchObject([
      {
        section: 'STATUES',
        name: 'Darth Vader',
        category: null,
        primaryImage: null,
        details: { section: 'STATUES', maker: sideshow, scale: null },
      },
    ]);
  });

  it('returns a book when q matches its author or its ISBN typed with hyphens', async () => {
    const pratchett = await createAuthor('Terry Pratchett');
    await createBook({ name: 'Mort', authorId: pratchett.id, isbn: '9780552131063' });

    const byAuthor = await api.inject({ method: 'GET', url: '/suggest', query: { q: 'pratchett', section: 'BOOKS' } });
    const byIsbn = await api.inject({ method: 'GET', url: '/suggest', query: { q: '978-0-552', section: 'BOOKS' } });

    const hit = { section: 'BOOKS', name: 'Mort', details: { section: 'BOOKS', author: pratchett } };
    expect(byAuthor.json<Body>().entries).toMatchObject([hit]);
    expect(byIsbn.json<Body>().entries).toMatchObject([hit]);
  });

  it('returns a game with its platform when q matches the platform', async () => {
    const nintendoSwitch = await createPlatform('Nintendo Switch');
    await createGame({ name: 'Zelda', platformId: nintendoSwitch.id, year: 2017 });
    await createGame({ name: 'Hades' });

    const response = await api.inject({ method: 'GET', url: '/suggest', query: { q: 'switch', section: 'GAMES' } });

    expect(response.json<Body>().entries).toMatchObject([
      { section: 'GAMES', name: 'Zelda', details: { section: 'GAMES', platform: nintendoSwitch, year: 2017 } },
    ]);
  });

  it('returns a Media title with its type and year when q matches its name', async () => {
    await createMediaTitle({ name: 'Alien', type: 'MOVIE', year: 1979 });

    const response = await api.inject({ method: 'GET', url: '/suggest', query: { q: 'alien', section: 'MEDIA' } });

    expect(response.json<Body>().entries).toMatchObject([
      { section: 'MEDIA', name: 'Alien', details: { section: 'MEDIA', type: 'MOVIE', year: 1979 } },
    ]);
  });

  it('returns a Lego set with its set number when q matches the set number', async () => {
    await createLegoSet({ name: 'Millennium Falcon', setNumber: '75192' });

    const response = await api.inject({ method: 'GET', url: '/suggest', query: { q: '75192', section: 'FUNKO,LEGO' } });

    expect(response.json<Body>().entries).toMatchObject([
      {
        section: 'LEGO',
        name: 'Millennium Falcon',
        details: { section: 'LEGO', setNumber: '75192', pieceCount: null },
      },
    ]);
  });
});

describe('GET /suggest without a section', () => {
  it('answers 400 in words when the section is missing', async () => {
    const response = await api.inject({ method: 'GET', url: '/suggest', query: { q: 'groot' } });

    expectSectionRequired(response);
  });
});
