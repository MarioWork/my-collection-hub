import { http, HttpResponse } from 'msw/http';
import { SectionUtil, SortingDirectionUtil } from '@app-types/utility';
import { mockStore } from '@mocks/mockStore';
import { server, TEST_BASE_API_URL } from '@mocks/server';
import { defaultCollectionIdOf } from '@test-utils/mockRows';
import legoSetService, { LegoSetApiSearchFields, LegoSetApiSortingFields } from './legoSetService';

const UNKNOWN_ID = 999;
const EMPTY_SET = { categoryId: null, setNumber: null, pieceCount: null, year: null };

// A set of the mock seed by name; a seed without it fails the test rather than skipping it.
function seededSetId(name: string): number {
  const legoSet = mockStore.legoSets.find((row) => row.name === name);

  if (!legoSet) throw new Error(`The mock seed has no set named ${name}`);

  return legoSet.id;
}

describe('getLegoSets', () => {
  it('sends the page, the sort and the filters under their wire names', async () => {
    let receivedQuery = new URLSearchParams();
    server.use(
      http.get(`${TEST_BASE_API_URL}/lego`, ({ request }) => {
        receivedQuery = new URL(request.url).searchParams;

        return HttpResponse.json({ data: [], currentPage: 2, totalResultNumber: 0 });
      }),
    );

    await legoSetService.getLegoSets({
      pagination: { page: '2', size: '24' },
      sortingField: LegoSetApiSortingFields.SET_NUMBER,
      direction: SortingDirectionUtil.DESC,
      [LegoSetApiSearchFields.QUERY]: 'falcon',
      [LegoSetApiSearchFields.CATEGORY_ID]: '1',
      [LegoSetApiSearchFields.TAG_ID]: '2',
    });

    expect(Object.fromEntries(receivedQuery)).toEqual({
      page: '2',
      size: '24',
      sorting_fields: 'SET_NUMBER',
      direction: 'DESC',
      q: 'falcon',
      categoryId: '1',
      tagId: '2',
    });
  });
});

describe('addLegoSet', () => {
  it('creates a set from only its name', async () => {
    const result = await legoSetService.addLegoSet({
      name: 'Rivendell',
      ...EMPTY_SET,
      collectionIds: [defaultCollectionIdOf(SectionUtil.LEGO)],
    });

    expect(result.success).toBe(true);
    expect(result.data).toMatchObject({ name: 'Rivendell', setNumber: null, category: null });
  });

  it('returns the 409 envelope, in words and with the holder, for a set number another set has', async () => {
    const result = await legoSetService.addLegoSet({
      ...EMPTY_SET,
      name: 'Falcon again',
      setNumber: '75192',
      collectionIds: [defaultCollectionIdOf(SectionUtil.LEGO)],
    });

    expect(result).toMatchObject({
      success: false,
      error: { statusCode: 409, message: 'Another set already has the set number 75192' },
    });
    expect(result.error?.existingId).toBeGreaterThan(0);
  });
});

describe('updateLegoSet', () => {
  it('returns the 400 envelope for a year out of range or no pieces, like the API', async () => {
    const tooOld = await legoSetService.updateLegoSet(seededSetId('Bonsai Tree'), { year: 1900 });
    const noPieces = await legoSetService.updateLegoSet(seededSetId('Bonsai Tree'), { pieceCount: 0 });

    expect(tooOld).toMatchObject({ success: false, error: { statusCode: 400 } });
    expect(noPieces).toMatchObject({ success: false, error: { statusCode: 400 } });
  });
});

describe('deleteLegoSet', () => {
  it('sends force=true when asked and answers 404 for an unknown set', async () => {
    let receivedForce: string | null = null;
    server.events.on('request:start', ({ request }) => {
      receivedForce = new URL(request.url).searchParams.get('force');
    });

    const result = await legoSetService.deleteLegoSet(UNKNOWN_ID, { force: true });

    server.events.removeAllListeners();
    expect(receivedForce).toBe('true');
    expect(result).toMatchObject({ success: false, error: { statusCode: 404 } });
  });
});
