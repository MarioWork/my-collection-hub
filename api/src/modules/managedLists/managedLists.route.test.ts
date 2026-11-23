// Every managed list answers the same five routes; a new list adds a row to LISTS.
import { buildApp, type App } from '../../app.ts';
import { resetTestDb } from '../../testDb.ts';
import { createBook, createMediaTitle, createStatue, type SignedInClient, signIn } from '../../testFixtures.ts';

const MISSING_ID = 999;
// A section with none of these lists' values, to try the same name elsewhere.
const OTHER_SECTION = 'FUNKO';

// `useValue` makes an entry of the list's section that uses the value.
type ListCase = {
  path: string;
  section: string;
  useValue: (id: number) => Promise<unknown>;
  first: string;
  second: string;
  inUse: string;
};

const LISTS: ListCase[] = [
  {
    path: '/makers',
    section: 'STATUES',
    useValue: (id) => createStatue({ makerId: id }),
    first: 'Sideshow',
    second: 'Prime 1 Studio',
    inUse: 'Statues still use this maker. Move them to another maker first',
  },
  {
    path: '/scales',
    section: 'STATUES',
    useValue: (id) => createStatue({ scaleId: id }),
    first: '1:4',
    second: '1:6',
    inUse: 'Statues still use this scale. Move them to another scale first',
  },
  {
    path: '/platforms',
    section: 'MEDIA',
    useValue: (id) => createMediaTitle({ platformId: id }),
    first: 'PlayStation 5',
    second: 'Switch',
    inUse: 'Titles still use this platform. Move them to another platform first',
  },
  {
    path: '/authors',
    section: 'BOOKS',
    useValue: (id) => createBook({ authorId: id }),
    first: 'Terry Pratchett',
    second: 'Eiichiro Oda',
    inUse: 'Books still use this author. Move them to another author first',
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

describe.each(LISTS)('managed list $path', ({ path, section: listSection, useValue, first, second, inUse }) => {
  async function add(name: string, section = listSection) {
    return api.inject({ method: 'POST', url: path, payload: { section, name } });
  }

  it('lists the section’s values by name with how many entries use each when some are in use', async () => {
    const used = (await add(first)).json<ValueBody>();
    await add(second);
    await add('Elsewhere', OTHER_SECTION);
    await useValue(used.id);

    const response = await api.inject({ method: 'GET', url: path, query: { section: listSection } });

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
    const elsewhere = await add(first, OTHER_SECTION);

    expect(taken.statusCode).toBe(409);
    expect(elsewhere.statusCode).toBe(201);
  });

  it('renames a value when a new name is sent', async () => {
    const value = (await add(first)).json<ValueBody>();

    const response = await api.inject({ method: 'PATCH', url: `${path}/${value.id}`, payload: { name: second } });

    expect(response.statusCode).toBe(200);
    expect(response.json<ValueBody>().name).toBe(second);
  });

  it('deletes a value when no entry uses it', async () => {
    const value = (await add(first)).json<ValueBody>();

    const response = await api.inject({ method: 'DELETE', url: `${path}/${value.id}` });

    expect(response.statusCode).toBe(204);
    expect((await api.inject({ method: 'GET', url: `${path}/${value.id}` })).statusCode).toBe(404);
  });

  it('returns 409 in words when an entry uses the value', async () => {
    const value = (await add(first)).json<ValueBody>();
    await useValue(value.id);

    const response = await api.inject({ method: 'DELETE', url: `${path}/${value.id}` });

    expect(response.statusCode).toBe(409);
    expect(response.json()).toEqual({ code: 'CONFLICT', message: inUse });
  });

  it('returns 404 when the value does not exist', async () => {
    const response = await api.inject({ method: 'DELETE', url: `${path}/${MISSING_ID}` });

    expect(response.statusCode).toBe(404);
  });
});
