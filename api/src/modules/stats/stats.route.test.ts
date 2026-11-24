import { buildApp, type App } from '../../app.ts';
import { SECTION_REQUIRED_MESSAGE } from '../../lib/sections.ts';
import { resetTestDb } from '../../testDb.ts';
import {
  createCategory,
  createCollection,
  createFunko,
  createItem,
  createOtherSectionEntry,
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

describe('GET /stats', () => {
  it('totals the funkos, categories and images in every collection of the user’s when they have items', async () => {
    const marvel = await createCategory('Pop! Marvel');
    const owned = await createCollection({ name: 'Owned', isDefault: true });
    const wishlist = await createCollection({ name: 'Wishlist' });
    await createTag();
    const funko = await createFunko({ categoryId: marvel.id });
    await createFunko({ categoryId: marvel.id });
    await createItem(owned.id, funko.id, { quantity: 2, purchasePriceCents: 1000 });

    const response = await api.inject({ method: 'GET', url: '/stats', query: { section: 'FUNKO' } });

    expect(response.statusCode).toBe(200);
    expect(response.json()).toEqual({
      entryCount: 1,
      categoryCount: 1,
      tagCount: 1,
      imageCount: 0,
      imageBytes: 0,
      collections: [
        { id: owned.id, name: 'Owned', isDefault: true, itemCount: 1, totalQuantity: 2, totalSpentCents: 2000 },
        { id: wishlist.id, name: 'Wishlist', isDefault: false, itemCount: 0, totalQuantity: 0, totalSpentCents: 0 },
      ],
      byCategory: [{ id: marvel.id, name: 'Pop! Marvel', entryCount: 1 }],
    });
  });

  it('totals only that section when ?section= names one', async () => {
    const funkoOwned = await createCollection({ name: 'Owned', isDefault: true });
    await createItem(funkoOwned.id, (await createFunko()).id, { purchasePriceCents: 1500 });
    const booksOwned = await createCollection({ name: 'Owned', section: 'BOOKS', isDefault: true });
    const booksWishlist = await createCollection({ name: 'Wishlist', section: 'BOOKS' });
    await createTag('Shelf 1', 'BOOKS');
    const book = await createOtherSectionEntry('Dune');
    await createItem(booksOwned.id, book.id, { quantity: 3, purchasePriceCents: 900 });

    const response = await api.inject({ method: 'GET', url: '/stats?section=BOOKS' });

    expect(response.statusCode).toBe(200);
    expect(response.json()).toMatchObject({
      entryCount: 1,
      tagCount: 1,
      collections: [
        { id: booksOwned.id, name: 'Owned', isDefault: true, itemCount: 1, totalQuantity: 3, totalSpentCents: 2700 },
        {
          id: booksWishlist.id,
          name: 'Wishlist',
          isDefault: false,
          itemCount: 0,
          totalQuantity: 0,
          totalSpentCents: 0,
        },
      ],
    });
  });

  it('returns 400 when the section does not exist', async () => {
    const response = await api.inject({ method: 'GET', url: '/stats?section=COMICS' });

    expect(response.statusCode).toBe(400);
  });
});

describe('GET /stats without a section', () => {
  it('answers 400 in words when the section is missing', async () => {
    const response = await api.inject({ method: 'GET', url: '/stats' });

    expect(response.statusCode).toBe(400);
    expect(response.json<{ issues: { message: string }[] }>().issues.map((issue) => issue.message)).toEqual([
      SECTION_REQUIRED_MESSAGE,
    ]);
  });
});
