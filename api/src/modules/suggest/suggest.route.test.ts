import { buildApp, type App } from '../../app.ts';
import { resetTestDb } from '../../testDb.ts';
import {
  createCategory,
  createCollection,
  createFunko,
  createLegoSet,
  createMediaTitle,
  createSeries,
  createStatue,
  createTag,
  type SignedInClient,
  signIn,
} from '../../testFixtures.ts';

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

    const response = await api.inject({ method: 'GET', url: '/suggest', query: { q: 'marvel' } });

    expect(response.statusCode).toBe(200);
    const body = response.json<{
      funkos: { name: string }[];
      categories: { name: string }[];
      collections: { name: string }[];
      tags: { name: string }[];
    }>();
    expect(body.funkos.map((funko) => funko.name)).toEqual(['Captain Marvel', 'Groot']);
    expect(body.categories.map((category) => category.name)).toEqual(['Pop! Marvel']);
    expect(body.collections.map((collection) => collection.name)).toEqual(['Marvel shelf']);
    expect(body.tags.map((tag) => tag.name)).toEqual(['Marvel box']);
  });

  it('returns the matching series and their funkos carrying the series when q matches a series name', async () => {
    const mandalorian = await createSeries('The Mandalorian');
    await createSeries('Stranger Things');
    await createFunko({ name: 'Grogu', seriesId: mandalorian.id });

    const response = await api.inject({ method: 'GET', url: '/suggest', query: { q: 'mandalorian' } });

    const body = response.json<{ funkos: { name: string; series: unknown }[]; series: unknown[] }>();
    expect(body.series).toEqual([{ id: mandalorian.id, section: 'FUNKO', name: 'The Mandalorian' }]);
    expect(body.funkos).toEqual([
      expect.objectContaining({ name: 'Grogu', series: { id: mandalorian.id, name: 'The Mandalorian' } }),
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
    const body = response.json<{
      funkos: { name: string }[];
      categories: { section: string; name: string }[];
      collections: { section: string; name: string }[];
      tags: unknown[];
    }>();
    expect(body.funkos.map((funko) => funko.name)).toEqual(['Captain Marvel']);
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

    expect(response.json<{ funkos: unknown[] }>().funkos).toEqual([]);
  });

  it('returns 400 when the section does not exist', async () => {
    const response = await api.inject({ method: 'GET', url: '/suggest', query: { q: 'marvel', section: 'COMICS' } });

    expect(response.statusCode).toBe(400);
  });

  it('returns 400 when q is missing', async () => {
    const response = await api.inject({ method: 'GET', url: '/suggest' });

    expect(response.statusCode).toBe(400);
  });
});

describe('GET /suggest across sections', () => {
  it('returns the matching statues as entries when Statues is asked for', async () => {
    await createStatue({ name: 'Iron Man Mark III' });
    await createFunko({ name: 'Iron Man' });

    const both = await api.inject({ method: 'GET', url: '/suggest', query: { q: 'iron', section: 'FUNKO,STATUES' } });
    const funkoOnly = await api.inject({ method: 'GET', url: '/suggest', query: { q: 'iron' } });

    type Body = { funkos: { name: string }[]; entries: { name: string; section: string }[] };
    expect(both.json<Body>().entries).toEqual([
      expect.objectContaining({ name: 'Iron Man Mark III', section: 'STATUES' }),
    ]);
    expect(both.json<Body>().funkos.map((funko) => funko.name)).toEqual(['Iron Man']);
    expect(funkoOnly.json<Body>().entries).toEqual([]);
  });

  it('returns the matching Media titles as entries when Media is asked for', async () => {
    await createMediaTitle({ name: 'Alien' });
    await createStatue({ name: 'Alien Queen' });

    const response = await api.inject({ method: 'GET', url: '/suggest', query: { q: 'alien', section: 'MEDIA' } });

    type Body = { entries: { name: string; section: string }[] };
    expect(response.json<Body>().entries).toEqual([expect.objectContaining({ name: 'Alien', section: 'MEDIA' })]);
  });

  it('returns the matching Lego sets as entries when Lego is asked for', async () => {
    await createLegoSet({ name: 'Millennium Falcon', setNumber: '75192' });

    const response = await api.inject({
      method: 'GET',
      url: '/suggest',
      query: { q: 'falcon', section: 'FUNKO,LEGO' },
    });

    type Body = { entries: { name: string; section: string }[] };
    expect(response.json<Body>().entries).toEqual([
      expect.objectContaining({ name: 'Millennium Falcon', section: 'LEGO' }),
    ]);
  });
});
