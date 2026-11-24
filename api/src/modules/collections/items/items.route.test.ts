import { buildApp, type App } from '../../../app.ts';
import { prisma } from '../../../lib/prisma.ts';
import { resetTestDb } from '../../../testDb.ts';
import {
  createAuthor,
  createBook,
  createCategory,
  createCollection,
  createFunko,
  createGame,
  createItem,
  createLegoSet,
  createMaker,
  createMediaTitle,
  createPlatform,
  createScale,
  createSeries,
  createStatue,
  createTag,
  type SignedInClient,
  signIn,
} from '../../../testFixtures.ts';

const MISSING_ID = 999;
const INVALID_ID = 'abc';
// One past the largest Postgres integer, the type of the price column.
const PRICE_PAST_INTEGER_RANGE = 2_147_483_648;

type ItemBody = {
  id: number;
  collection: { id: number; name: string };
  entry: { id: number; name: string; section: string; category: { name: string } | null };
  details: { section: string } & Record<string, unknown>;
  quantity: number;
  condition: string | null;
  purchasePriceCents: number | null;
  purchaseCurrency: string;
  purchasedAt: string | null;
  notes: string | null;
  tags: { id: number; name: string }[];
};
type ListBody = { data: ItemBody[]; totalResultNumber: number };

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

function itemsUrl(collectionId: number): string {
  return `/collections/${collectionId}/items`;
}

async function seed() {
  const owned = await createCollection({ name: 'Owned', isDefault: true });
  const wishlist = await createCollection({ name: 'Wishlist' });
  const marvel = await createCategory('Pop! Marvel');
  const spiderMan = await createFunko({ name: 'Spider-Man', number: '03', categoryId: marvel.id });
  const vader = await createFunko({ name: 'Darth Vader', number: '01' });
  const box = await createTag('Box 3');
  const shelf = await createTag('Shelf');

  return { owned, wishlist, marvel, spiderMan, vader, box, shelf };
}

describe('GET /collections/:collectionId/items', () => {
  it('lists the items of one collection with their entry, funko details and tags when no params are sent', async () => {
    const { owned, wishlist, spiderMan, vader, box } = await seed();
    await createItem(owned.id, spiderMan.id, { tagIds: [box.id], purchasePriceCents: 1499 });
    await createItem(wishlist.id, vader.id);

    const response = await api.inject({ method: 'GET', url: itemsUrl(owned.id) });

    expect(response.statusCode).toBe(200);
    const body = response.json<ListBody>();
    expect(body.totalResultNumber).toBe(1);
    expect(body.data[0]).toMatchObject({
      collection: { name: 'Owned' },
      entry: { name: 'Spider-Man', section: 'FUNKO', category: { name: 'Pop! Marvel' } },
      details: { section: 'FUNKO', number: '03', type: 'POP', isChase: false, exclusive: '' },
      purchasePriceCents: 1499,
      purchaseCurrency: 'EUR',
      tags: [{ name: 'Box 3' }],
    });
  });

  it('filters by tag, condition and purchase date range and sorts by price when those params are sent', async () => {
    const { owned, spiderMan, vader, box } = await seed();
    const third = await createFunko({ name: 'Groot' });
    await createItem(owned.id, spiderMan.id, {
      tagIds: [box.id],
      condition: 'MINT_IN_BOX',
      purchasePriceCents: 1499,
      purchasedAt: '2024-03-02',
    });
    await createItem(owned.id, vader.id, {
      condition: 'MINT_IN_BOX',
      purchasePriceCents: 899,
      purchasedAt: '2022-12-24',
    });
    await createItem(owned.id, third.id, {
      condition: 'OUT_OF_BOX',
      purchasePriceCents: 2999,
      purchasedAt: '2025-01-01',
    });

    const byTag = await api.inject({ method: 'GET', url: itemsUrl(owned.id), query: { tagId: String(box.id) } });
    const byCondition = await api.inject({
      method: 'GET',
      url: itemsUrl(owned.id),
      query: { condition: 'MINT_IN_BOX' },
    });
    const byDate = await api.inject({
      method: 'GET',
      url: itemsUrl(owned.id),
      query: { purchasedFrom: '2024-01-01', purchasedTo: '2024-12-31' },
    });
    const byPrice = await api.inject({
      method: 'GET',
      url: itemsUrl(owned.id),
      query: { sorting_fields: 'PURCHASE_PRICE', direction: 'DESC' },
    });

    expect(byTag.json<ListBody>().data.map((item) => item.entry.name)).toEqual(['Spider-Man']);
    expect(byCondition.json<ListBody>().totalResultNumber).toBe(2);
    expect(byDate.json<ListBody>().data.map((item) => item.entry.name)).toEqual(['Spider-Man']);
    expect(byPrice.json<ListBody>().data.map((item) => item.purchasePriceCents)).toEqual([2999, 1499, 899]);
  });

  it('keeps the series items and embeds the series in the funko details when seriesId is set', async () => {
    const { owned, spiderMan, vader } = await seed();
    const mandalorian = await createSeries('The Mandalorian');
    const grogu = await createFunko({ name: 'Grogu', seriesId: mandalorian.id });
    await createItem(owned.id, spiderMan.id);
    await createItem(owned.id, vader.id);
    await createItem(owned.id, grogu.id);

    const response = await api.inject({
      method: 'GET',
      url: itemsUrl(owned.id),
      query: { seriesId: String(mandalorian.id) },
    });

    const body = response.json<ListBody>();
    expect(body.totalResultNumber).toBe(1);
    expect(body.data[0]).toMatchObject({
      entry: { name: 'Grogu' },
      details: { section: 'FUNKO', series: { id: mandalorian.id, name: 'The Mandalorian' } },
    });
  });

  it("keeps the series' books when seriesId is set on a Books collection", async () => {
    const owned = await createCollection({ name: 'Owned', section: 'BOOKS' });
    const discworld = await createSeries('Discworld', 'BOOKS');
    const mort = await createBook({ name: 'Mort', seriesId: discworld.id });
    const dune = await createBook({ name: 'Dune' });
    await createItem(owned.id, mort.id);
    await createItem(owned.id, dune.id);

    const response = await api.inject({
      method: 'GET',
      url: itemsUrl(owned.id),
      query: { seriesId: String(discworld.id) },
    });

    expect(response.json<ListBody>().data.map((item) => item.entry.name)).toEqual(['Mort']);
  });

  it('returns 400 when a collection of another section than Funko is sorted by number', async () => {
    const owned = await createCollection({ name: 'Owned', section: 'LEGO' });

    const response = await api.inject({ method: 'GET', url: itemsUrl(owned.id), query: { sorting_fields: 'NUMBER' } });

    expect(response.statusCode).toBe(400);
    expect(response.json()).toMatchObject({ message: 'Only a Funko collection sorts by number' });
  });

  it('returns 400 with VALIDATION_ERROR when the condition is unknown', async () => {
    const { owned } = await seed();

    const response = await api.inject({ method: 'GET', url: itemsUrl(owned.id), query: { condition: 'SHINY' } });

    expect(response.statusCode).toBe(400);
    expect(response.json()).toMatchObject({ code: 'VALIDATION_ERROR' });
  });

  it('returns 404 when the collection does not exist', async () => {
    const response = await api.inject({ method: 'GET', url: itemsUrl(MISSING_ID) });

    expect(response.statusCode).toBe(404);
  });
});

describe('GET /collections/:collectionId/items/:itemId', () => {
  it('returns the item with its entry and tags when it is in the collection', async () => {
    const { owned, spiderMan, box } = await seed();
    const item = await createItem(owned.id, spiderMan.id, { tagIds: [box.id], notes: 'Gift' });

    const response = await api.inject({ method: 'GET', url: `${itemsUrl(owned.id)}/${item.id}` });

    expect(response.statusCode).toBe(200);
    expect(response.json()).toMatchObject({
      id: item.id,
      collection: { id: owned.id, name: 'Owned' },
      entry: { id: spiderMan.id, name: 'Spider-Man' },
      notes: 'Gift',
      tags: [{ id: box.id, name: 'Box 3' }],
    });
  });

  it('returns 400 when the item id is not a positive integer', async () => {
    const { owned } = await seed();

    const response = await api.inject({ method: 'GET', url: `${itemsUrl(owned.id)}/${INVALID_ID}` });

    expect(response.statusCode).toBe(400);
    expect(response.json()).toMatchObject({ code: 'VALIDATION_ERROR' });
  });

  it('returns 404 when the item is in another collection', async () => {
    const { owned, wishlist, spiderMan } = await seed();
    const item = await createItem(wishlist.id, spiderMan.id);

    const response = await api.inject({ method: 'GET', url: `${itemsUrl(owned.id)}/${item.id}` });

    expect(response.statusCode).toBe(404);
  });
});

describe('GET /items', () => {
  it('returns 404 because there is no list of items across collections (ADR 0005)', async () => {
    const response = await api.inject({ method: 'GET', url: '/items' });

    expect(response.statusCode).toBe(404);
  });
});

describe('POST /collections/:collectionId/items', () => {
  it('adds the funko with tags, price and date and returns 201 when every field is valid', async () => {
    const { owned, spiderMan, box, shelf } = await seed();

    const response = await api.inject({
      method: 'POST',
      url: itemsUrl(owned.id),
      payload: {
        entryId: spiderMan.id,
        quantity: 2,
        condition: 'MINT_IN_BOX',
        purchasePriceCents: 1499,
        purchasedAt: '2024-03-02',
        notes: 'Birthday gift',
        tagIds: [box.id, shelf.id],
      },
    });

    expect(response.statusCode).toBe(201);
    expect(response.json()).toMatchObject({
      quantity: 2,
      condition: 'MINT_IN_BOX',
      purchasePriceCents: 1499,
      purchasedAt: '2024-03-02',
      notes: 'Birthday gift',
      tags: [{ name: 'Box 3' }, { name: 'Shelf' }],
    });
  });

  it('returns 400 with VALIDATION_ERROR when the price is past the integer range', async () => {
    const { owned, spiderMan } = await seed();

    const response = await api.inject({
      method: 'POST',
      url: itemsUrl(owned.id),
      payload: { entryId: spiderMan.id, purchasePriceCents: PRICE_PAST_INTEGER_RANGE },
    });

    expect(response.statusCode).toBe(400);
    expect(response.json()).toMatchObject({ code: 'VALIDATION_ERROR' });
  });

  it('returns 409 with the existing item id when the funko is already in the collection', async () => {
    const { owned, spiderMan } = await seed();
    const existing = await createItem(owned.id, spiderMan.id);

    const response = await api.inject({ method: 'POST', url: itemsUrl(owned.id), payload: { entryId: spiderMan.id } });

    expect(response.statusCode).toBe(409);
    expect(response.json()).toMatchObject({ code: 'CONFLICT', existingId: existing.id });
  });

  it('returns 400 when the quantity is zero or the date is malformed', async () => {
    const { owned, spiderMan } = await seed();

    const zeroQuantity = await api.inject({
      method: 'POST',
      url: itemsUrl(owned.id),
      payload: { entryId: spiderMan.id, quantity: 0 },
    });
    const badDate = await api.inject({
      method: 'POST',
      url: itemsUrl(owned.id),
      payload: { entryId: spiderMan.id, purchasedAt: '02/03/2024' },
    });

    expect(zeroQuantity.statusCode).toBe(400);
    expect(badDate.statusCode).toBe(400);
  });

  it('returns 404 when a tag does not exist', async () => {
    const { owned, spiderMan } = await seed();

    const response = await api.inject({
      method: 'POST',
      url: itemsUrl(owned.id),
      payload: { entryId: spiderMan.id, tagIds: [MISSING_ID] },
    });

    expect(response.statusCode).toBe(404);
    expect(response.json()).toMatchObject({ code: 'NOT_FOUND', message: `Tag ${MISSING_ID} not found` });
  });

  it('returns 404 when the funko does not exist', async () => {
    const { owned } = await seed();

    const response = await api.inject({ method: 'POST', url: itemsUrl(owned.id), payload: { entryId: MISSING_ID } });

    expect(response.statusCode).toBe(404);
  });

  it('returns 404 when the collection does not exist', async () => {
    const { spiderMan } = await seed();

    const response = await api.inject({
      method: 'POST',
      url: itemsUrl(MISSING_ID),
      payload: { entryId: spiderMan.id },
    });

    expect(response.statusCode).toBe(404);
  });

  it('returns 400 when the funko is added to a collection of another section', async () => {
    const { spiderMan } = await seed();
    const statuesOwned = await createCollection({ name: 'Owned', section: 'STATUES' });

    const response = await api.inject({
      method: 'POST',
      url: itemsUrl(statuesOwned.id),
      payload: { entryId: spiderMan.id },
    });

    expect(response.statusCode).toBe(400);
    expect(response.json()).toMatchObject({
      message: `Collection ${statuesOwned.id} is in another section than the entry`,
    });
  });

  it('returns 400 when a tag belongs to another section', async () => {
    const { owned, spiderMan } = await seed();
    const legoTag = await createTag('Box 3', 'LEGO');

    const response = await api.inject({
      method: 'POST',
      url: itemsUrl(owned.id),
      payload: { entryId: spiderMan.id, tagIds: [legoTag.id] },
    });

    expect(response.statusCode).toBe(400);
    expect(response.json()).toMatchObject({ message: `Tag ${legoTag.id} belongs to another section than the item` });
  });
});

describe('PATCH /collections/:collectionId/items/:itemId', () => {
  it('replaces the tag set when tagIds is sent and keeps it when it is not', async () => {
    const { owned, spiderMan, box, shelf } = await seed();
    const item = await createItem(owned.id, spiderMan.id, { tagIds: [box.id] });

    const replaced = await api.inject({
      method: 'PATCH',
      url: `${itemsUrl(owned.id)}/${item.id}`,
      payload: { tagIds: [shelf.id] },
    });
    const untouched = await api.inject({
      method: 'PATCH',
      url: `${itemsUrl(owned.id)}/${item.id}`,
      payload: { notes: 'Moved shelves' },
    });

    expect(replaced.json<ItemBody>().tags).toEqual([{ id: shelf.id, name: 'Shelf' }]);
    expect(untouched.json<ItemBody>()).toMatchObject({ notes: 'Moved shelves', tags: [{ name: 'Shelf' }] });
  });

  it('returns 400 when the body tries to change the funko', async () => {
    const { owned, spiderMan, vader } = await seed();
    const item = await createItem(owned.id, spiderMan.id);

    const response = await api.inject({
      method: 'PATCH',
      url: `${itemsUrl(owned.id)}/${item.id}`,
      payload: { entryId: vader.id },
    });

    expect(response.statusCode).toBe(400);
  });

  it('returns 404 when the item is in another collection', async () => {
    const { owned, wishlist, spiderMan } = await seed();
    const item = await createItem(wishlist.id, spiderMan.id);

    const response = await api.inject({
      method: 'PATCH',
      url: `${itemsUrl(owned.id)}/${item.id}`,
      payload: { notes: 'x' },
    });

    expect(response.statusCode).toBe(404);
  });

  it('returns 400 when a tag belongs to another section', async () => {
    const { owned, vader } = await seed();
    const legoTag = await createTag('Box 3', 'LEGO');
    const item = await createItem(owned.id, vader.id);

    const response = await api.inject({
      method: 'PATCH',
      url: `${itemsUrl(owned.id)}/${item.id}`,
      payload: { tagIds: [legoTag.id] },
    });

    expect(response.statusCode).toBe(400);
  });
});

describe('POST /collections/:collectionId/items/:itemId/move', () => {
  it('moves the item and keeps its tags and notes when the target collection does not have the funko', async () => {
    const { owned, wishlist, spiderMan, box } = await seed();
    const item = await createItem(wishlist.id, spiderMan.id, { tagIds: [box.id], notes: 'Wanted' });

    const response = await api.inject({
      method: 'POST',
      url: `${itemsUrl(wishlist.id)}/${item.id}/move`,
      payload: { toCollectionId: owned.id },
    });

    expect(response.statusCode).toBe(200);
    expect(response.json()).toMatchObject({
      collection: { name: 'Owned' },
      notes: 'Wanted',
      tags: [{ name: 'Box 3' }],
    });
    const gone = await api.inject({ method: 'GET', url: `${itemsUrl(wishlist.id)}/${item.id}` });
    expect(gone.statusCode).toBe(404);
  });

  it('returns 409 when the funko is already in the target collection', async () => {
    const { owned, wishlist, spiderMan } = await seed();
    await createItem(owned.id, spiderMan.id);
    const item = await createItem(wishlist.id, spiderMan.id);

    const response = await api.inject({
      method: 'POST',
      url: `${itemsUrl(wishlist.id)}/${item.id}/move`,
      payload: { toCollectionId: owned.id },
    });

    expect(response.statusCode).toBe(409);
  });

  it('returns 400 when the target is the collection the item is already in', async () => {
    const { wishlist, spiderMan } = await seed();
    const item = await createItem(wishlist.id, spiderMan.id);

    const response = await api.inject({
      method: 'POST',
      url: `${itemsUrl(wishlist.id)}/${item.id}/move`,
      payload: { toCollectionId: wishlist.id },
    });

    expect(response.statusCode).toBe(400);
    expect(response.json()).toMatchObject({ code: 'VALIDATION_ERROR' });
  });

  it('returns 404 when the target collection does not exist', async () => {
    const { wishlist, spiderMan } = await seed();
    const item = await createItem(wishlist.id, spiderMan.id);

    const response = await api.inject({
      method: 'POST',
      url: `${itemsUrl(wishlist.id)}/${item.id}/move`,
      payload: { toCollectionId: MISSING_ID },
    });

    expect(response.statusCode).toBe(404);
  });

  it('returns 400 when the item is moved to a collection of another section', async () => {
    const { wishlist, spiderMan } = await seed();
    const item = await createItem(wishlist.id, spiderMan.id);
    const booksOwned = await createCollection({ name: 'Owned', section: 'BOOKS' });

    const response = await api.inject({
      method: 'POST',
      url: `${itemsUrl(wishlist.id)}/${item.id}/move`,
      payload: { toCollectionId: booksOwned.id },
    });

    expect(response.statusCode).toBe(400);
  });
});

describe('DELETE /collections/:collectionId/items/:itemId', () => {
  it('removes the item and keeps the funko when the funko has another copy', async () => {
    const { owned, wishlist, spiderMan } = await seed();
    const item = await createItem(owned.id, spiderMan.id);
    await createItem(wishlist.id, spiderMan.id);

    const response = await api.inject({ method: 'DELETE', url: `${itemsUrl(owned.id)}/${item.id}` });

    expect(response.statusCode).toBe(204);
    expect((await api.inject({ method: 'GET', url: `/funkos/${spiderMan.id}` })).statusCode).toBe(200);
  });

  it("returns 409 LAST_COPY naming the funko and keeps the item when it is the funko's only copy", async () => {
    const { owned, spiderMan } = await seed();
    const item = await createItem(owned.id, spiderMan.id);

    const response = await api.inject({ method: 'DELETE', url: `${itemsUrl(owned.id)}/${item.id}` });

    expect(response.statusCode).toBe(409);
    expect(response.json()).toEqual({
      code: 'LAST_COPY',
      message: 'This is the last copy of "Spider-Man". Delete the funko instead',
      entryIds: [spiderMan.id],
      entries: [{ id: spiderMan.id, name: 'Spider-Man' }],
    });
    expect((await api.inject({ method: 'GET', url: `${itemsUrl(owned.id)}/${item.id}` })).statusCode).toBe(200);
  });

  it("removes one and keeps the other when both of a funko's copies are removed at once", async () => {
    const { owned, wishlist, spiderMan } = await seed();
    const first = await createItem(owned.id, spiderMan.id);
    const second = await createItem(wishlist.id, spiderMan.id);

    const responses = await Promise.all([
      api.inject({ method: 'DELETE', url: `${itemsUrl(owned.id)}/${first.id}` }),
      api.inject({ method: 'DELETE', url: `${itemsUrl(wishlist.id)}/${second.id}` }),
    ]);

    expect(responses.map((response) => response.statusCode).sort()).toEqual([204, 409]);
    expect(await prisma.collectionItem.count({ where: { entryId: spiderMan.id } })).toBe(1);
  });

  it("names the section's own noun when a statue's only copy is removed", async () => {
    const owned = await createCollection({ name: 'Owned', section: 'STATUES' });
    const groot = await createStatue({ name: 'Groot' });
    const item = await createItem(owned.id, groot.id);

    const response = await api.inject({ method: 'DELETE', url: `${itemsUrl(owned.id)}/${item.id}` });

    expect(response.json()).toMatchObject({
      code: 'LAST_COPY',
      message: 'This is the last copy of "Groot". Delete the statue instead',
    });
  });

  it('returns 400 when the item id is not a positive integer', async () => {
    const { owned } = await seed();

    const response = await api.inject({ method: 'DELETE', url: `${itemsUrl(owned.id)}/${INVALID_ID}` });

    expect(response.statusCode).toBe(400);
  });

  it('returns 404 when the item is in another collection', async () => {
    const { owned, wishlist, spiderMan } = await seed();
    const item = await createItem(wishlist.id, spiderMan.id);

    const response = await api.inject({ method: 'DELETE', url: `${itemsUrl(owned.id)}/${item.id}` });

    expect(response.statusCode).toBe(404);
  });
});

describe('items of a statue', () => {
  it('returns the entry summary and its statue details when a statue is added to a Statues collection', async () => {
    const owned = await createCollection({ name: 'Owned', section: 'STATUES' });
    const groot = await createStatue({ name: 'Groot' });

    const response = await api.inject({ method: 'POST', url: itemsUrl(owned.id), payload: { entryId: groot.id } });

    expect(response.statusCode).toBe(201);
    expect(response.json<ItemBody>()).toMatchObject({
      entry: { name: 'Groot', section: 'STATUES' },
      details: { section: 'STATUES', maker: null, scale: null },
    });
  });

  it('returns 500 with INTERNAL_ERROR when the statue has lost its details row', async () => {
    const owned = await createCollection({ name: 'Owned', section: 'STATUES' });
    const groot = await createStatue();
    await createItem(owned.id, groot.id);
    await prisma.statueDetails.delete({ where: { entryId: groot.id } });

    const response = await api.inject({ method: 'GET', url: itemsUrl(owned.id) });

    expect(response.statusCode).toBe(500);
    expect(response.json()).toMatchObject({ code: 'INTERNAL_ERROR' });
  });

  it('returns 400 when the collection is a Funko one', async () => {
    const funkoOwned = await createCollection({ name: 'Owned' });
    const groot = await createStatue();

    const response = await api.inject({ method: 'POST', url: itemsUrl(funkoOwned.id), payload: { entryId: groot.id } });

    expect(response.statusCode).toBe(400);
  });
});

describe("items' section details", () => {
  it("returns each section's own details when its collection is listed", async () => {
    const sideshow = await createMaker('Sideshow');
    const quarter = await createScale('1:4');
    const pratchett = await createAuthor('Terry Pratchett');
    const discworld = await createSeries('Discworld', 'BOOKS');
    const switchPlatform = await createPlatform('Switch');
    const statue = await createStatue({ makerId: sideshow.id, scaleId: quarter.id });
    const book = await createBook({
      authorId: pratchett.id,
      seriesId: discworld.id,
      format: 'PAPERBACK',
      volumeNumber: 4,
    });
    const title = await createMediaTitle({ type: 'MOVIE', format: 'UHD_4K', year: 1979 });
    const game = await createGame({ platformId: switchPlatform.id, format: 'CARTRIDGE', year: 2017 });
    const set = await createLegoSet({ setNumber: '10497', pieceCount: 2861, year: 2022 });
    const cases = [
      {
        section: 'STATUES' as const,
        entryId: statue.id,
        details: { maker: { name: 'Sideshow' }, scale: { name: '1:4' } },
      },
      {
        section: 'BOOKS' as const,
        entryId: book.id,
        details: {
          author: { name: 'Terry Pratchett' },
          series: { name: 'Discworld' },
          format: 'PAPERBACK',
          volumeNumber: 4,
        },
      },
      {
        section: 'MEDIA' as const,
        entryId: title.id,
        details: { type: 'MOVIE', format: 'UHD_4K', year: 1979 },
      },
      {
        section: 'GAMES' as const,
        entryId: game.id,
        details: { platform: { name: 'Switch' }, format: 'CARTRIDGE', year: 2017 },
      },
      {
        section: 'LEGO' as const,
        entryId: set.id,
        details: { setNumber: '10497', pieceCount: 2861, year: 2022 },
      },
    ];

    for (const { section, entryId, details } of cases) {
      const owned = await createCollection({ name: 'Owned', section });
      await createItem(owned.id, entryId);

      const response = await api.inject({ method: 'GET', url: itemsUrl(owned.id) });

      expect(response.json<ListBody>().data[0]?.details).toMatchObject({ section, ...details });
    }
  });
});

describe("items' conditions per section", () => {
  const BOOKS_CONDITIONS_MESSAGE = 'Books take one of these conditions: New, Like new, Good, Worn';

  async function booksSeed() {
    const owned = await createCollection({ name: 'Owned', section: 'BOOKS' });
    const dune = await createBook({ name: 'Dune' });

    return { owned, dune };
  }

  it("adds a book copy when its condition is one of the Books section's", async () => {
    const { owned, dune } = await booksSeed();

    const response = await api.inject({
      method: 'POST',
      url: itemsUrl(owned.id),
      payload: { entryId: dune.id, condition: 'LIKE_NEW' },
    });

    expect(response.statusCode).toBe(201);
    expect(response.json<ItemBody>().condition).toBe('LIKE_NEW');
  });

  it('returns 400 in words naming the Books conditions and adds nothing when a book copy has a box condition', async () => {
    const { owned, dune } = await booksSeed();

    const response = await api.inject({
      method: 'POST',
      url: itemsUrl(owned.id),
      payload: { entryId: dune.id, condition: 'MINT_IN_BOX' },
    });

    expect(response.statusCode).toBe(400);
    expect(response.json()).toMatchObject({ code: 'VALIDATION_ERROR', message: BOOKS_CONDITIONS_MESSAGE });
    expect(await prisma.collectionItem.count()).toBe(0);
  });

  it('returns 400 and keeps the condition when a funko copy is patched to a Lego condition', async () => {
    const { owned, spiderMan } = await seed();
    const item = await createItem(owned.id, spiderMan.id, { condition: 'MINT_IN_BOX' });

    const response = await api.inject({
      method: 'PATCH',
      url: `${itemsUrl(owned.id)}/${item.id}`,
      payload: { condition: 'SEALED' },
    });

    expect(response.statusCode).toBe(400);
    expect(response.json()).toMatchObject({
      message: 'Funkos take one of these conditions: Mint in box, Box damaged, Out of box',
    });
    const stored = await prisma.collectionItem.findUnique({ where: { id: item.id }, select: { condition: true } });
    expect(stored).toEqual({ condition: 'MINT_IN_BOX' });
  });

  it('clears the condition when a patch sends null', async () => {
    const { owned, dune } = await booksSeed();
    const item = await createItem(owned.id, dune.id, { condition: 'WORN' });

    const response = await api.inject({
      method: 'PATCH',
      url: `${itemsUrl(owned.id)}/${item.id}`,
      payload: { condition: null },
    });

    expect(response.statusCode).toBe(200);
    expect(response.json<ItemBody>().condition).toBeNull();
  });

  it("returns 400 in words when a collection's list is filtered by another section's condition", async () => {
    const { owned } = await booksSeed();

    const response = await api.inject({ method: 'GET', url: itemsUrl(owned.id), query: { condition: 'OUT_OF_BOX' } });

    expect(response.statusCode).toBe(400);
    expect(response.json()).toMatchObject({ message: BOOKS_CONDITIONS_MESSAGE });
  });
});
