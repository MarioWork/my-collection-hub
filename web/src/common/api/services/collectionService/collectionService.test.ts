import { http, HttpResponse } from 'msw/http';
import { SectionUtil, SortingDirectionUtil } from '@app-types/utility';
import { mockStore } from '@mocks/mockStore';
import { TEST_BASE_API_URL, server } from '@mocks/server';
import collectionService, { CollectionApiSearchFields, CollectionApiSortingFields } from './collectionService';

const OWNED_COLLECTION_ID = 1;
const WISHLIST_COLLECTION_ID = 2;

describe('getCollections', () => {
  it('sends the section, page, sort and name filter under their wire names', async () => {
    let receivedQuery = new URLSearchParams();
    server.use(
      http.get(`${TEST_BASE_API_URL}/collections`, ({ request }) => {
        receivedQuery = new URL(request.url).searchParams;

        return HttpResponse.json({ data: [], currentPage: 1, totalResultNumber: 0 });
      }),
    );

    await collectionService.getCollections({
      section: SectionUtil.FUNKO,
      pagination: { page: '2', size: '20' },
      sortingField: CollectionApiSortingFields.CREATION_DATE,
      direction: SortingDirectionUtil.DESC,
      [CollectionApiSearchFields.NAME]: 'wish',
    });

    expect(Object.fromEntries(receivedQuery)).toEqual({
      section: 'FUNKO',
      page: '2',
      size: '20',
      sorting_fields: 'CREATION_DATE',
      direction: 'DESC',
      name: 'wish',
    });
  });

  it('returns the seeded collections with item counts and money spent', async () => {
    const response = await collectionService.getCollections({
      section: SectionUtil.FUNKO,
      pagination: { page: '1', size: '10' },
    });

    expect(
      response.data.map(({ name, isDefault, itemCount, totalQuantity, totalSpentCents }) => [
        name,
        isDefault,
        itemCount,
        totalQuantity,
        totalSpentCents,
      ]),
    ).toEqual([
      ['Owned', true, 24, 25, 25384],
      ['Wishlist', false, 6, 6, 0],
    ]);
  });
});

describe('addCollection', () => {
  it('returns the new, empty collection', async () => {
    const result = await collectionService.addCollection({
      section: SectionUtil.FUNKO,
      name: 'Trades',
      notes: 'To swap',
      isDefault: false,
    });

    expect(result).toMatchObject({
      success: true,
      data: { name: 'Trades', notes: 'To swap', isDefault: false, itemCount: 0 },
    });
  });

  it('returns the 409 envelope for a taken name', async () => {
    const result = await collectionService.addCollection({
      section: SectionUtil.FUNKO,
      name: 'Wishlist',
      notes: null,
      isDefault: false,
    });

    expect(result).toMatchObject({ success: false, error: { statusCode: 409 } });
  });
});

describe('updateCollection', () => {
  it('moves the default flag to the updated collection', async () => {
    const result = await collectionService.updateCollection(WISHLIST_COLLECTION_ID, { isDefault: true });
    const previous = await collectionService.getCollection(OWNED_COLLECTION_ID);

    expect(result.data).toMatchObject({ name: 'Wishlist', isDefault: true });
    expect(previous.isDefault).toBe(false);
  });

  it('returns the 409 envelope when unsetting the default', async () => {
    const result = await collectionService.updateCollection(OWNED_COLLECTION_ID, { isDefault: false });

    expect(result).toMatchObject({ success: false, error: { statusCode: 409 } });
  });
});

describe('deleteCollection', () => {
  // A collection of the user's own holding the only copy of one funko, moved there from the Wishlist.
  async function ownCollectionWithLastCopy() {
    const created = await collectionService.addCollection({
      section: SectionUtil.FUNKO,
      name: 'For sale',
      notes: null,
      isDefault: false,
    });
    const collectionId = created.data?.id ?? 0;
    const wishlistCopy = mockStore.items.find((item) => item.collectionId === WISHLIST_COLLECTION_ID);

    if (!wishlistCopy) throw new Error('The mock seed has no Wishlist item');

    wishlistCopy.collectionId = collectionId;

    return { collectionId, entryId: wishlistCopy.entryId };
  }

  it('returns the 409 BUILT_IN_COLLECTION envelope for Owned and the Wishlist', async () => {
    const owned = await collectionService.deleteCollection(OWNED_COLLECTION_ID);
    const wishlist = await collectionService.deleteCollection(WISHLIST_COLLECTION_ID, { force: true });

    expect(owned).toMatchObject({ success: false, error: { statusCode: 409, code: 'BUILT_IN_COLLECTION' } });
    expect(wishlist).toMatchObject({ success: false, error: { statusCode: 409, code: 'BUILT_IN_COLLECTION' } });
  });

  it('returns the 409 LAST_COPY envelope, naming the funko, while it holds its only copy', async () => {
    const { collectionId, entryId } = await ownCollectionWithLastCopy();

    const result = await collectionService.deleteCollection(collectionId);

    expect(result).toMatchObject({
      success: false,
      error: { statusCode: 409, code: 'LAST_COPY', entryIds: [entryId], entries: [{ id: entryId }] },
    });
  });

  it('deletes the collection with the funkos only in it when forced', async () => {
    const { collectionId, entryId } = await ownCollectionWithLastCopy();

    const result = await collectionService.deleteCollection(collectionId, { force: true });

    expect(result.success).toBe(true);
    expect(mockStore.collections.some((collection) => collection.id === collectionId)).toBe(false);
    expect(mockStore.funkos.some((funko) => funko.id === entryId)).toBe(false);
  });

  it('sends force=true only when asked', async () => {
    const forces: (string | null)[] = [];
    server.events.on('request:start', ({ request }) => {
      forces.push(new URL(request.url).searchParams.get('force'));
    });

    await collectionService.deleteCollection(WISHLIST_COLLECTION_ID);
    await collectionService.deleteCollection(WISHLIST_COLLECTION_ID, { force: true });

    server.events.removeAllListeners();
    expect(forces).toEqual([null, 'true']);
  });
});
