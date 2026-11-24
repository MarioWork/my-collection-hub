import { SECTIONS } from '../../../lib/sections.ts';
import { buildApp, type App } from '../../../app.ts';
import { signIn } from '../../../testFixtures.ts';

let app: App;

// No resetTestDb() here: this file's database is the migrated template untouched, the one a fresh install starts with.
beforeAll(async () => {
  app = await buildApp();
});

afterAll(async () => {
  await app.close();
});

describe('GET /collections', () => {
  it('lists Owned as the default collection and Wishlist when the database was just migrated', async () => {
    const api = await signIn(app);

    const response = await api.inject({ method: 'GET', url: '/collections', query: { section: 'FUNKO' } });

    expect(response.statusCode).toBe(200);
    const body = response.json<{ data: { name: string; isDefault: boolean }[] }>();
    expect(body.data.map(({ name, isDefault }) => ({ name, isDefault }))).toEqual([
      { name: 'Owned', isDefault: true },
      { name: 'Wishlist', isDefault: false },
    ]);
  });

  it.each(SECTIONS)(
    'lists Owned as the default and Wishlist in the %s section when the database was just migrated',
    async (section) => {
      const api = await signIn(app);

      const response = await api.inject({ method: 'GET', url: '/collections', query: { section } });

      const body = response.json<{ data: { name: string; isDefault: boolean; section: string }[] }>();
      expect(body.data.map(({ name, isDefault, section: rowSection }) => ({ name, isDefault, rowSection }))).toEqual([
        { name: 'Owned', isDefault: true, rowSection: section },
        { name: 'Wishlist', isDefault: false, rowSection: section },
      ]);
    },
  );
});
