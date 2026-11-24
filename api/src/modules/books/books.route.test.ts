// The Books section's catalogue (issue #62), built like Statues from the shared entry pieces.
import { buildApp, type App } from '../../app.ts';
import { resetTestDb } from '../../testDb.ts';
import { booksRepository } from './books.repository.ts';
import {
  createAuthor,
  createBook,
  createCategory,
  createCollection,
  defaultCollectionId,
  createFunko,
  createItem,
  createSeries,
  createTag,
  makeImage,
  type SignedInClient,
  signIn,
  toFormData,
} from '../../testFixtures.ts';

const URL = '/books';
const MISSING_ID = 999;
const COLOUR_OF_MAGIC_ISBN = '9780552124751';
const ONE_PIECE_ISBN = '9781569319017';

type NamedBody = { id: number; name: string } | null;

type BookBody = {
  id: number;
  name: string;
  category: NamedBody;
  author: NamedBody;
  series: NamedBody;
  isbn: string | null;
  format: string | null;
  volumeNumber: number | null;
  collections: { id: number; name: string }[];
  primaryImage: { smallUrl: string } | null;
};

type ListBody = { data: BookBody[]; totalResultNumber: number };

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
  ownedId = await defaultCollectionId('BOOKS');
});

async function listNames(query: Record<string, string>): Promise<string[]> {
  const response = await api.inject({ method: 'GET', url: URL, query });

  return response.json<ListBody>().data.map((book) => book.name);
}

async function seedShelf() {
  const fantasy = await createCategory('Fantasy', 'BOOKS');
  const pratchett = await createAuthor('Terry Pratchett');
  const oda = await createAuthor('Eiichiro Oda');
  const discworld = await createSeries('Discworld', 'BOOKS');
  const onePiece = await createSeries('One Piece', 'BOOKS');
  const colourOfMagic = await createBook({
    name: 'The Colour of Magic',
    categoryId: fantasy.id,
    authorId: pratchett.id,
    seriesId: discworld.id,
    isbn: COLOUR_OF_MAGIC_ISBN,
    format: 'PAPERBACK',
    volumeNumber: 1,
  });
  const romanceDawn = await createBook({
    name: 'Romance Dawn',
    authorId: oda.id,
    seriesId: onePiece.id,
    isbn: ONE_PIECE_ISBN,
    format: 'MANGA',
    volumeNumber: 1,
  });
  const dune = await createBook({ name: 'Dune' });
  const owned = await createCollection({ name: 'Owned', section: 'BOOKS' });
  const shelf = await createTag('Shelf 2', 'BOOKS');

  await createItem(owned.id, colourOfMagic.id, { tagIds: [shelf.id] });

  return { fantasy, pratchett, oda, discworld, onePiece, colourOfMagic, romanceDawn, dune, owned, shelf };
}

describe('POST /books', () => {
  it('creates a book when only the name and a collection are sent', async () => {
    const response = await api.inject({
      method: 'POST',
      url: URL,
      payload: { collectionIds: [ownedId], name: 'Dune' },
    });

    expect(response.statusCode).toBe(201);
    expect(response.json<BookBody>()).toMatchObject({
      name: 'Dune',
      category: null,
      author: null,
      series: null,
      isbn: null,
      format: null,
      volumeNumber: null,
      collections: [{ id: ownedId, name: 'Owned' }],
      primaryImage: null,
    });
  });

  it('creates a book, storing the ISBN without hyphens, when every field is sent', async () => {
    const fantasy = await createCategory('Fantasy', 'BOOKS');
    const pratchett = await createAuthor('Terry Pratchett');
    const discworld = await createSeries('Discworld', 'BOOKS');

    const response = await api.inject({
      method: 'POST',
      url: URL,
      payload: {
        collectionIds: [ownedId],
        name: 'The Colour of Magic',
        categoryId: fantasy.id,
        authorId: pratchett.id,
        seriesId: discworld.id,
        isbn: '978-0-552-12475-1',
        format: 'HARDCOVER',
        volumeNumber: 1,
      },
    });

    expect(response.statusCode).toBe(201);
    expect(response.json<BookBody>()).toMatchObject({
      category: { id: fantasy.id, name: 'Fantasy' },
      author: { id: pratchett.id, name: 'Terry Pratchett' },
      series: { id: discworld.id, name: 'Discworld' },
      isbn: COLOUR_OF_MAGIC_ISBN,
      format: 'HARDCOVER',
      volumeNumber: 1,
    });
  });

  it('returns 400 when the name is missing', async () => {
    const response = await api.inject({ method: 'POST', url: URL, payload: {} });

    expect(response.statusCode).toBe(400);
    expect(response.json()).toMatchObject({ code: 'VALIDATION_ERROR' });
  });

  it.each([
    ['the ISBN is not 10 or 13 digits', { isbn: '12345' }],
    ['the format is not one of the fixed four', { format: 'EBOOK' }],
    ['the volume number is not positive', { volumeNumber: 0 }],
  ])('returns 400 with VALIDATION_ERROR when %s', async (_scenario, fields) => {
    const response = await api.inject({
      method: 'POST',
      url: URL,
      payload: { collectionIds: [ownedId], name: 'Dune', ...fields },
    });

    expect(response.statusCode).toBe(400);
    expect(response.json()).toMatchObject({ code: 'VALIDATION_ERROR' });
  });

  it('returns 400 when the series is a Funko one', async () => {
    const funkoSeries = await createSeries('Marvel');

    const response = await api.inject({
      method: 'POST',
      url: URL,
      payload: { collectionIds: [ownedId], name: 'X', seriesId: funkoSeries.id },
    });

    expect(response.statusCode).toBe(400);
    expect(response.json<{ message: string }>().message).toContain('Series');
  });

  it('returns 400 when the author does not exist', async () => {
    const response = await api.inject({
      method: 'POST',
      url: URL,
      payload: { collectionIds: [ownedId], name: 'Dune', authorId: MISSING_ID },
    });

    expect(response.statusCode).toBe(400);
    expect(response.json<{ message: string }>().message).toContain('Author');
  });

  it('returns 409 in words when another book has the ISBN, however it is typed', async () => {
    const existing = await createBook({ isbn: COLOUR_OF_MAGIC_ISBN });

    const response = await api.inject({
      method: 'POST',
      url: URL,
      payload: { collectionIds: [ownedId], name: 'Copy', isbn: '978 0552124751' },
    });

    expect(response.statusCode).toBe(409);
    expect(response.json()).toMatchObject({
      code: 'CONFLICT',
      message: `Another book already has the ISBN ${COLOUR_OF_MAGIC_ISBN}`,
      existingId: existing.id,
    });
  });

  it('returns the same 409 in words when the ISBN is taken between the check and the save', async () => {
    const existing = await createBook({ isbn: COLOUR_OF_MAGIC_ISBN });
    // Another save took the ISBN after this one looked: the check sees it free, the unique index refuses it.
    vi.spyOn(booksRepository, 'findIdByIsbn').mockResolvedValueOnce(undefined);

    const response = await api.inject({
      method: 'POST',
      url: URL,
      payload: { collectionIds: [ownedId], name: 'Copy', isbn: COLOUR_OF_MAGIC_ISBN },
    });

    expect(response.statusCode).toBe(409);
    expect(response.json()).toMatchObject({
      message: `Another book already has the ISBN ${COLOUR_OF_MAGIC_ISBN}`,
      existingId: existing.id,
    });
  });
});

describe('GET /books', () => {
  it('lists only the books, by name with their collections, when funkos exist too', async () => {
    const { owned } = await seedShelf();
    await createFunko({ name: 'Aaron' });

    const response = await api.inject({ method: 'GET', url: URL });

    const body = response.json<ListBody>();
    expect(body.data.map((book) => book.name)).toEqual(['Dune', 'Romance Dawn', 'The Colour of Magic']);
    expect(body.totalResultNumber).toBe(3);
    expect(body.data[2]?.collections).toEqual([{ id: owned.id, name: 'Owned' }]);
  });

  it('finds a book when q matches its name, category, author, series, ISBN, collection or tag', async () => {
    await seedShelf();

    expect(await listNames({ q: 'dune' })).toEqual(['Dune']);
    expect(await listNames({ q: 'fantasy' })).toEqual(['The Colour of Magic']);
    expect(await listNames({ q: 'oda' })).toEqual(['Romance Dawn']);
    expect(await listNames({ q: 'discworld' })).toEqual(['The Colour of Magic']);
    expect(await listNames({ q: '1569319' })).toEqual(['Romance Dawn']);
    expect(await listNames({ q: '978-1-56931-901-7' })).toEqual(['Romance Dawn']);
    expect(await listNames({ q: 'owned' })).toEqual(['The Colour of Magic']);
    expect(await listNames({ q: 'shelf' })).toEqual(['The Colour of Magic']);
  });

  it('keeps only the matching books when a category, collection, tag, author, series or format is given', async () => {
    const { fantasy, owned, shelf, oda, discworld } = await seedShelf();

    expect(await listNames({ categoryId: String(fantasy.id) })).toEqual(['The Colour of Magic']);
    expect(await listNames({ collectionId: String(owned.id) })).toEqual(['The Colour of Magic']);
    expect(await listNames({ tagId: String(shelf.id) })).toEqual(['The Colour of Magic']);
    expect(await listNames({ authorId: String(oda.id) })).toEqual(['Romance Dawn']);
    expect(await listNames({ seriesId: String(discworld.id) })).toEqual(['The Colour of Magic']);
    expect(await listNames({ format: 'MANGA' })).toEqual(['Romance Dawn']);
  });

  it('returns 400 with VALIDATION_ERROR when the format filter is unknown', async () => {
    const response = await api.inject({ method: 'GET', url: URL, query: { format: 'EBOOK' } });

    expect(response.statusCode).toBe(400);
    expect(response.json()).toMatchObject({ code: 'VALIDATION_ERROR' });
  });

  it('returns 400 with VALIDATION_ERROR when a filter id is not a number', async () => {
    const response = await api.inject({ method: 'GET', url: URL, query: { authorId: 'abc' } });

    expect(response.statusCode).toBe(400);
  });

  it('lists the newest first when sorted by CREATION_DATE DESC', async () => {
    await seedShelf();

    expect(await listNames({ sorting_fields: 'CREATION_DATE', direction: 'DESC' })).toEqual([
      'Dune',
      'Romance Dawn',
      'The Colour of Magic',
    ]);
  });
});

describe('GET /books/:bookId', () => {
  it('returns the book with its images when it has one', async () => {
    const { dune } = await seedShelf();
    await api.inject({
      method: 'POST',
      url: `/entries/${dune.id}/images`,
      payload: toFormData([{ buffer: await makeImage() }]),
    });

    const response = await api.inject({ method: 'GET', url: `${URL}/${dune.id}` });

    expect(response.statusCode).toBe(200);
    const body = response.json<BookBody & { images: { url: string }[] }>();
    expect(body.images).toHaveLength(1);
    expect(body.primaryImage?.smallUrl).toContain(`/uploads/funkos/${dune.id}/`);
  });

  it('returns 404 when the id is a funko’s', async () => {
    const funko = await createFunko();

    const response = await api.inject({ method: 'GET', url: `${URL}/${funko.id}` });

    expect(response.statusCode).toBe(404);
  });
});

describe('PATCH /books/:bookId', () => {
  it('changes the name and author, and clears the series and ISBN, when they are sent or null', async () => {
    const { colourOfMagic, oda } = await seedShelf();

    const response = await api.inject({
      method: 'PATCH',
      url: `${URL}/${colourOfMagic.id}`,
      payload: { name: 'The Colour of Magic (1983)', authorId: oda.id, seriesId: null, isbn: null },
    });

    expect(response.statusCode).toBe(200);
    expect(response.json<BookBody>()).toMatchObject({
      name: 'The Colour of Magic (1983)',
      author: { id: oda.id, name: 'Eiichiro Oda' },
      series: null,
      isbn: null,
      format: 'PAPERBACK',
      category: { name: 'Fantasy' },
    });
  });

  it('returns 200 when the book sends its own ISBN again', async () => {
    const { colourOfMagic } = await seedShelf();

    const response = await api.inject({
      method: 'PATCH',
      url: `${URL}/${colourOfMagic.id}`,
      payload: { isbn: COLOUR_OF_MAGIC_ISBN },
    });

    expect(response.statusCode).toBe(200);
  });

  it('returns 409 when another book has the ISBN', async () => {
    const { dune } = await seedShelf();

    const response = await api.inject({ method: 'PATCH', url: `${URL}/${dune.id}`, payload: { isbn: ONE_PIECE_ISBN } });

    expect(response.statusCode).toBe(409);
    expect(response.json<{ message: string }>().message).toBe(`Another book already has the ISBN ${ONE_PIECE_ISBN}`);
  });

  it('returns 400 with VALIDATION_ERROR when the name is emptied', async () => {
    const { dune } = await seedShelf();

    const response = await api.inject({ method: 'PATCH', url: `${URL}/${dune.id}`, payload: { name: '  ' } });

    expect(response.statusCode).toBe(400);
    expect(response.json()).toMatchObject({ code: 'VALIDATION_ERROR' });
  });

  it('returns 400 when the category is a Statues one', async () => {
    const { dune } = await seedShelf();
    const statuesCategory = await createCategory('Marvel', 'STATUES');

    const response = await api.inject({
      method: 'PATCH',
      url: `${URL}/${dune.id}`,
      payload: { categoryId: statuesCategory.id },
    });

    expect(response.statusCode).toBe(400);
    expect(response.json<{ message: string }>().message).toContain('Category');
  });

  it('returns 404 when it does not exist', async () => {
    const response = await api.inject({ method: 'PATCH', url: `${URL}/${MISSING_ID}`, payload: { name: 'X' } });

    expect(response.statusCode).toBe(404);
  });
});

describe('DELETE /books/:bookId', () => {
  it('returns 409 IN_COLLECTIONS when it sits in a collection, and deletes it when force=true', async () => {
    const { colourOfMagic } = await seedShelf();

    const refused = await api.inject({ method: 'DELETE', url: `${URL}/${colourOfMagic.id}` });
    const forced = await api.inject({
      method: 'DELETE',
      url: `${URL}/${colourOfMagic.id}`,
      query: { force: 'true' },
    });

    expect(refused.statusCode).toBe(409);
    expect(refused.json<{ code: string }>().code).toBe('IN_COLLECTIONS');
    expect(refused.json<{ message: string }>().message).toContain('The book is in "Owned"');
    expect(forced.statusCode).toBe(204);
    expect((await api.inject({ method: 'GET', url: `${URL}/${colourOfMagic.id}` })).statusCode).toBe(404);
  });

  it('returns 404 and keeps the funko when the id is a funko’s', async () => {
    const funko = await createFunko();

    const response = await api.inject({ method: 'DELETE', url: `${URL}/${funko.id}` });

    expect(response.statusCode).toBe(404);
    expect((await api.inject({ method: 'GET', url: `/funkos/${funko.id}` })).statusCode).toBe(200);
  });
});

describe('/books/:bookId with bad input', () => {
  it.each([
    { method: 'GET' as const },
    { method: 'PATCH' as const, payload: { name: 'X' } },
    { method: 'DELETE' as const },
  ])(
    'returns 400 with VALIDATION_ERROR when $method gets a book id that is not a number',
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
