// Every managed list answers the same five routes; a new list adds a row to LISTS.
import { buildApp, type App } from '../../app.ts';
import { resetTestDb } from '../../testDb.ts';
import { createStatue, type SignedInClient, signIn } from '../../testFixtures.ts';

const MISSING_ID = 999;

type ListCase = { path: string; detailField: 'makerId' | 'scaleId'; first: string; second: string; inUse: string };

const LISTS: ListCase[] = [
  {
    path: '/makers',
    detailField: 'makerId',
    first: 'Sideshow',
    second: 'Prime 1 Studio',
    inUse: 'Statues still use this maker. Move them to another maker first',
  },
  {
    path: '/scales',
    detailField: 'scaleId',
    first: '1:4',
    second: '1:6',
    inUse: 'Statues still use this scale. Move them to another scale first',
  },
];

type ValueBody = { id: number; section: string; name: string; entryCount: number };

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

describe.each(LISTS)('managed list $path', ({ path, detailField, first, second, inUse }) => {
  async function add(name: string, section = 'STATUES') {
    return api.inject({ method: 'POST', url: path, payload: { section, name } });
  }

  it('lists the section values by name with how many entries use each', async () => {
    const used = (await add(first)).json<ValueBody>();
    await add(second);
    await add('Elsewhere', 'BOOKS');
    await createStatue({ [detailField]: used.id });

    const response = await api.inject({ method: 'GET', url: path, query: { section: 'STATUES' } });

    expect(response.statusCode).toBe(200);
    const names = response.json<{ data: ValueBody[] }>().data.map((value) => [value.name, value.entryCount]);
    expect(names).toEqual(
      [
        [first, 1],
        [second, 0],
      ].sort((one, other) => String(one[0]).localeCompare(String(other[0]))),
    );
  });

  it('returns 400 when the section is missing', async () => {
    const response = await api.inject({ method: 'POST', url: path, payload: { name: first } });

    expect(response.statusCode).toBe(400);
  });

  it('returns 409 when the name is taken in the section, and allows it in another', async () => {
    await add(first);

    const taken = await add(first);
    const elsewhere = await add(first, 'BOOKS');

    expect(taken.statusCode).toBe(409);
    expect(elsewhere.statusCode).toBe(201);
  });

  it('renames a value', async () => {
    const value = (await add(first)).json<ValueBody>();

    const response = await api.inject({ method: 'PATCH', url: `${path}/${value.id}`, payload: { name: second } });

    expect(response.statusCode).toBe(200);
    expect(response.json<ValueBody>().name).toBe(second);
  });

  it('deletes an unused value', async () => {
    const value = (await add(first)).json<ValueBody>();

    const response = await api.inject({ method: 'DELETE', url: `${path}/${value.id}` });

    expect(response.statusCode).toBe(204);
    expect((await api.inject({ method: 'GET', url: `${path}/${value.id}` })).statusCode).toBe(404);
  });

  it('refuses to delete a value a statue uses, with 409 in words', async () => {
    const value = (await add(first)).json<ValueBody>();
    await createStatue({ [detailField]: value.id });

    const response = await api.inject({ method: 'DELETE', url: `${path}/${value.id}` });

    expect(response.statusCode).toBe(409);
    expect(response.json()).toEqual({ code: 'CONFLICT', message: inUse });
  });

  it('returns 404 when the value does not exist', async () => {
    const response = await api.inject({ method: 'DELETE', url: `${path}/${MISSING_ID}` });

    expect(response.statusCode).toBe(404);
  });
});
