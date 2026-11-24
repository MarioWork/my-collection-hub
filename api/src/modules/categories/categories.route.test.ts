import { buildApp, type App } from '../../app.ts';
import { SECTION_REQUIRED_MESSAGE } from '../../lib/sections.ts';
import { resetTestDb } from '../../testDb.ts';
import { createCategory, createFunko, createLegoSet, type SignedInClient, signIn } from '../../testFixtures.ts';

const URL = '/categories';
const MISSING_ID = 999;
const INVALID_ID = 'abc';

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

describe('GET /categories', () => {
  it('lists categories by name with their funko count when only the section is sent', async () => {
    const marvel = await createCategory('Pop! Marvel');
    await createCategory('Pop! Animation');
    await createFunko({ categoryId: marvel.id });
    await createFunko({ categoryId: marvel.id });

    const response = await api.inject({ method: 'GET', url: URL, query: { section: 'FUNKO' } });

    expect(response.statusCode).toBe(200);
    const body = response.json<{ data: { name: string; entryCount: number }[]; totalResultNumber: number }>();
    expect(body.data.map((category) => [category.name, category.entryCount])).toEqual([
      ['Pop! Animation', 0],
      ['Pop! Marvel', 2],
    ]);
    expect(body.totalResultNumber).toBe(2);
  });

  it('keeps the matching categories when name is a fragment in another case', async () => {
    await createCategory('Pop! Marvel');
    await createCategory('Pop! Star Wars');

    const response = await api.inject({ method: 'GET', url: URL, query: { section: 'FUNKO', name: 'marvel' } });

    expect(response.json<{ data: { name: string }[] }>().data.map((category) => category.name)).toEqual([
      'Pop! Marvel',
    ]);
  });

  it('returns 400 with VALIDATION_ERROR when the page size is above the cap', async () => {
    const response = await api.inject({ method: 'GET', url: URL, query: { section: 'FUNKO', size: '101' } });

    expect(response.statusCode).toBe(400);
    expect(response.json()).toMatchObject({ code: 'VALIDATION_ERROR' });
  });

  it('lists only the asked section’s categories when section is set', async () => {
    await createCategory('Marvel');
    await createCategory('Marvel', 'STATUES');
    await createCategory('DC', 'STATUES');

    const funko = await api.inject({ method: 'GET', url: URL, query: { section: 'FUNKO' } });
    const statues = await api.inject({ method: 'GET', url: URL, query: { section: 'STATUES' } });

    type Rows = { data: { name: string; section: string }[] };
    expect(funko.json<Rows>().data.map(({ name, section }) => [name, section])).toEqual([['Marvel', 'FUNKO']]);
    expect(statues.json<Rows>().data.map(({ name, section }) => [name, section])).toEqual([
      ['DC', 'STATUES'],
      ['Marvel', 'STATUES'],
    ]);
  });
});

describe('GET /categories/:categoryId', () => {
  it('returns the category when it exists', async () => {
    const created = await createCategory('Pop! Star Wars');

    const response = await api.inject({ method: 'GET', url: `${URL}/${created.id}` });

    expect(response.statusCode).toBe(200);
    expect(response.json()).toMatchObject({ id: created.id, name: 'Pop! Star Wars', entryCount: 0 });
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

describe('POST /categories', () => {
  it('creates the category with a trimmed name when the name has spaces around it', async () => {
    const response = await api.inject({
      method: 'POST',
      url: URL,
      payload: { section: 'FUNKO', name: '  Pop! Games  ' },
    });

    expect(response.statusCode).toBe(201);
    expect(response.json()).toMatchObject({ name: 'Pop! Games', entryCount: 0 });
  });

  it('returns 400 when the name is empty', async () => {
    const response = await api.inject({ method: 'POST', url: URL, payload: { section: 'FUNKO', name: ' ' } });

    expect(response.statusCode).toBe(400);
    expect(response.json()).toMatchObject({ code: 'VALIDATION_ERROR', issues: [{ path: '/name' }] });
  });

  it('returns 409 when the name is taken', async () => {
    await createCategory('Pop! Games');

    const response = await api.inject({ method: 'POST', url: URL, payload: { section: 'FUNKO', name: 'Pop! Games' } });

    expect(response.statusCode).toBe(409);
    expect(response.json()).toMatchObject({ code: 'CONFLICT' });
  });

  it('creates the category in the given section when the name is taken only in another one', async () => {
    await createCategory('Marvel');

    const created = await api.inject({ method: 'POST', url: URL, payload: { name: 'Marvel', section: 'BOOKS' } });
    const taken = await api.inject({ method: 'POST', url: URL, payload: { name: 'Marvel', section: 'BOOKS' } });

    expect(created.statusCode).toBe(201);
    expect(created.json()).toMatchObject({ name: 'Marvel', section: 'BOOKS' });
    expect(taken.statusCode).toBe(409);
  });

  it('returns 400 when the section is unknown', async () => {
    const response = await api.inject({ method: 'POST', url: URL, payload: { name: 'X', section: 'COMICS' } });

    expect(response.statusCode).toBe(400);
  });
});

describe('PATCH /categories/:categoryId', () => {
  it('renames the category when it exists', async () => {
    const created = await createCategory();

    const response = await api.inject({ method: 'PATCH', url: `${URL}/${created.id}`, payload: { name: 'Renamed' } });

    expect(response.statusCode).toBe(200);
    expect(response.json()).toMatchObject({ id: created.id, name: 'Renamed' });
  });

  it('returns 409 when the new name is taken', async () => {
    await createCategory('Pop! Marvel');
    const created = await createCategory();

    const response = await api.inject({
      method: 'PATCH',
      url: `${URL}/${created.id}`,
      payload: { name: 'Pop! Marvel' },
    });

    expect(response.statusCode).toBe(409);
  });

  it('returns 400 when the body carries an unknown key', async () => {
    const created = await createCategory();

    const response = await api.inject({ method: 'PATCH', url: `${URL}/${created.id}`, payload: { colour: 'red' } });

    expect(response.statusCode).toBe(400);
    expect(response.json()).toMatchObject({ code: 'VALIDATION_ERROR' });
  });

  it('returns 404 when it does not exist', async () => {
    const response = await api.inject({ method: 'PATCH', url: `${URL}/${MISSING_ID}`, payload: { name: 'x' } });

    expect(response.statusCode).toBe(404);
  });

  it('returns 400 when the body tries to change the section', async () => {
    const existing = await createCategory('Marvel');

    const response = await api.inject({ method: 'PATCH', url: `${URL}/${existing.id}`, payload: { section: 'LEGO' } });

    expect(response.statusCode).toBe(400);
  });
});

describe('DELETE /categories/:categoryId', () => {
  it('removes the category with 204 when no funko uses it', async () => {
    const created = await createCategory();

    const response = await api.inject({ method: 'DELETE', url: `${URL}/${created.id}` });

    expect(response.statusCode).toBe(204);
  });

  it('returns 409 in words and keeps the category and its funkos when funkos still use it', async () => {
    const created = await createCategory();
    const funko = await createFunko({ categoryId: created.id });

    const response = await api.inject({ method: 'DELETE', url: `${URL}/${created.id}` });

    expect(response.statusCode).toBe(409);
    expect(response.json()).toEqual({
      code: 'CONFLICT',
      message: 'Funkos still use this category. Move them to another category first',
    });
    const funkoResponse = await api.inject({ method: 'GET', url: `/funkos/${funko.id}` });
    expect(funkoResponse.json()).toMatchObject({ id: funko.id, category: { id: created.id } });
  });

  it('calls it a theme in the refusal when Lego sets still use it', async () => {
    const starWars = await createCategory('Star Wars', 'LEGO');
    await createLegoSet({ categoryId: starWars.id });

    const response = await api.inject({ method: 'DELETE', url: `${URL}/${starWars.id}` });

    expect(response.statusCode).toBe(409);
    expect(response.json<{ message: string }>().message).toBe(
      'Sets still use this theme. Move them to another theme first',
    );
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

describe('/categories without a section', () => {
  it.each([
    ['GET', '/categories', undefined],
    ['POST', '/categories', { name: 'Pop! Marvel' }],
  ] as const)('answers 400 in words when %s %s names no section', async (method, url, payload) => {
    const response = await api.inject({ method, url, payload });

    expect(response.statusCode).toBe(400);
    expect(response.json<{ issues: { message: string }[] }>().issues.map((issue) => issue.message)).toEqual([
      SECTION_REQUIRED_MESSAGE,
    ]);
  });
});
