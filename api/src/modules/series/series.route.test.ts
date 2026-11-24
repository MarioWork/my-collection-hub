import { buildApp, type App } from '../../app.ts';
import { SECTION_REQUIRED_MESSAGE } from '../../lib/sections.ts';
import { resetTestDb } from '../../testDb.ts';
import { createBook, createFunko, createSeries, type SignedInClient, signIn } from '../../testFixtures.ts';

const URL = '/series';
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

describe('GET /series', () => {
  it('lists series by name with their funko count when only the section is sent', async () => {
    const strangerThings = await createSeries('Stranger Things');
    await createSeries('Daredevil: Born Again');
    await createFunko({ seriesId: strangerThings.id });
    await createFunko({ seriesId: strangerThings.id });

    const response = await api.inject({ method: 'GET', url: URL, query: { section: 'FUNKO' } });

    expect(response.statusCode).toBe(200);
    const body = response.json<{ data: { name: string; entryCount: number }[]; totalResultNumber: number }>();
    expect(body.data.map((oneSeries) => [oneSeries.name, oneSeries.entryCount])).toEqual([
      ['Daredevil: Born Again', 0],
      ['Stranger Things', 2],
    ]);
    expect(body.totalResultNumber).toBe(2);
  });

  it('counts the books when the series is a Books one', async () => {
    const discworld = await createSeries('Discworld', 'BOOKS');
    await createBook({ seriesId: discworld.id });
    await createBook({ seriesId: discworld.id });

    const response = await api.inject({ method: 'GET', url: URL, query: { section: 'BOOKS' } });

    const body = response.json<{ data: { name: string; entryCount: number }[] }>();
    expect(body.data.map((oneSeries) => [oneSeries.name, oneSeries.entryCount])).toEqual([['Discworld', 2]]);
  });

  it('keeps the matching series when name is a fragment in another case', async () => {
    await createSeries('The Mandalorian');
    await createSeries('Stranger Things');

    const response = await api.inject({ method: 'GET', url: URL, query: { section: 'FUNKO', name: 'mandal' } });

    expect(response.json<{ data: { name: string }[] }>().data.map((oneSeries) => oneSeries.name)).toEqual([
      'The Mandalorian',
    ]);
  });

  it('returns 400 with VALIDATION_ERROR when the sort field is unknown', async () => {
    const response = await api.inject({
      method: 'GET',
      url: URL,
      query: { section: 'FUNKO', sorting_fields: 'SERIES' },
    });

    expect(response.statusCode).toBe(400);
    expect(response.json()).toMatchObject({ code: 'VALIDATION_ERROR' });
  });

  it('lists only the asked section’s series when section is set', async () => {
    await createSeries('Marvel');
    await createSeries('Marvel', 'STATUES');
    await createSeries('DC', 'STATUES');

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

describe('GET /series/:seriesId', () => {
  it('returns the series when it exists', async () => {
    const created = await createSeries('The Mandalorian');

    const response = await api.inject({ method: 'GET', url: `${URL}/${created.id}` });

    expect(response.statusCode).toBe(200);
    expect(response.json()).toMatchObject({ id: created.id, name: 'The Mandalorian', entryCount: 0 });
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

describe('POST /series', () => {
  it('creates the series with a trimmed name when the name has spaces around it', async () => {
    const response = await api.inject({
      method: 'POST',
      url: URL,
      payload: { section: 'FUNKO', name: '  Daredevil: Born Again  ' },
    });

    expect(response.statusCode).toBe(201);
    expect(response.json()).toMatchObject({ name: 'Daredevil: Born Again', entryCount: 0 });
  });

  it('returns 400 when the name is empty', async () => {
    const response = await api.inject({ method: 'POST', url: URL, payload: { section: 'FUNKO', name: ' ' } });

    expect(response.statusCode).toBe(400);
    expect(response.json()).toMatchObject({ code: 'VALIDATION_ERROR', issues: [{ path: '/name' }] });
  });

  it('returns 400 when the body has an unknown key', async () => {
    const response = await api.inject({
      method: 'POST',
      url: URL,
      payload: { section: 'FUNKO', name: 'Loki', year: 2021 },
    });

    expect(response.statusCode).toBe(400);
    expect(response.json()).toMatchObject({ code: 'VALIDATION_ERROR' });
  });

  it('returns 409 when the name is taken', async () => {
    await createSeries('Loki');

    const response = await api.inject({ method: 'POST', url: URL, payload: { section: 'FUNKO', name: 'Loki' } });

    expect(response.statusCode).toBe(409);
    expect(response.json()).toMatchObject({ code: 'CONFLICT' });
  });

  it('creates the series in the given section when the name is taken only in another one', async () => {
    await createSeries('Marvel');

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

describe('PATCH /series/:seriesId', () => {
  it('renames the series when it exists', async () => {
    const created = await createSeries();

    const response = await api.inject({ method: 'PATCH', url: `${URL}/${created.id}`, payload: { name: 'Renamed' } });

    expect(response.statusCode).toBe(200);
    expect(response.json()).toMatchObject({ id: created.id, name: 'Renamed' });
  });

  it('returns 409 when the new name is taken', async () => {
    await createSeries('Loki');
    const created = await createSeries();

    const response = await api.inject({ method: 'PATCH', url: `${URL}/${created.id}`, payload: { name: 'Loki' } });

    expect(response.statusCode).toBe(409);
  });

  it('returns 400 when the name is empty', async () => {
    const created = await createSeries();

    const response = await api.inject({ method: 'PATCH', url: `${URL}/${created.id}`, payload: { name: ' ' } });

    expect(response.statusCode).toBe(400);
    expect(response.json()).toMatchObject({ code: 'VALIDATION_ERROR' });
  });

  it('returns 404 when it does not exist', async () => {
    const response = await api.inject({ method: 'PATCH', url: `${URL}/${MISSING_ID}`, payload: { name: 'x' } });

    expect(response.statusCode).toBe(404);
  });

  it('returns 400 when the body tries to change the section', async () => {
    const existing = await createSeries('Marvel');

    const response = await api.inject({ method: 'PATCH', url: `${URL}/${existing.id}`, payload: { section: 'LEGO' } });

    expect(response.statusCode).toBe(400);
  });
});

describe('DELETE /series/:seriesId', () => {
  it('removes the series with 204 when no funko uses it', async () => {
    const created = await createSeries();

    const response = await api.inject({ method: 'DELETE', url: `${URL}/${created.id}` });

    expect(response.statusCode).toBe(204);
  });

  it('returns 409 in words and keeps the series and its funkos when funkos still use it', async () => {
    const created = await createSeries();
    const funko = await createFunko({ seriesId: created.id });

    const response = await api.inject({ method: 'DELETE', url: `${URL}/${created.id}` });

    expect(response.statusCode).toBe(409);
    expect(response.json()).toEqual({
      code: 'CONFLICT',
      message: 'Funkos still use this series. Move them to another series first',
    });
    const funkoResponse = await api.inject({ method: 'GET', url: `/funkos/${funko.id}` });
    expect(funkoResponse.json()).toMatchObject({ id: funko.id, series: { id: created.id } });
  });

  it('returns 409 in the Books words when a book still uses a Books series', async () => {
    const created = await createSeries('Discworld', 'BOOKS');
    await createBook({ seriesId: created.id });

    const response = await api.inject({ method: 'DELETE', url: `${URL}/${created.id}` });

    expect(response.statusCode).toBe(409);
    expect(response.json<{ message: string }>().message).toBe(
      'Books still use this series. Move them to another series first',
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

describe('/series without a section', () => {
  it.each([
    ['GET', '/series', undefined],
    ['POST', '/series', { name: 'Homecoming' }],
  ] as const)('answers 400 in words when %s %s names no section', async (method, url, payload) => {
    const response = await api.inject({ method, url, payload });

    expect(response.statusCode).toBe(400);
    expect(response.json<{ issues: { message: string }[] }>().issues.map((issue) => issue.message)).toEqual([
      SECTION_REQUIRED_MESSAGE,
    ]);
  });
});
