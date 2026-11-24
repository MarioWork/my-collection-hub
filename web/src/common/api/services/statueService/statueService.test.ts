import { http, HttpResponse } from 'msw/http';
import { SectionUtil, SortingDirectionUtil } from '@app-types/utility';
import { server, TEST_BASE_API_URL } from '@mocks/server';
import { defaultCollectionIdOf } from '@test-utils/mockRows';
import statueService, { StatueApiSearchFields, StatueApiSortingFields } from './statueService';

const UNKNOWN_ID = 999;

describe('getStatues', () => {
  it('sends the page, the sort and the filters under their wire names', async () => {
    let receivedQuery = new URLSearchParams();
    server.use(
      http.get(`${TEST_BASE_API_URL}/statues`, ({ request }) => {
        receivedQuery = new URL(request.url).searchParams;

        return HttpResponse.json({ data: [], currentPage: 2, totalResultNumber: 0 });
      }),
    );

    await statueService.getStatues({
      pagination: { page: '2', size: '24' },
      sortingField: StatueApiSortingFields.CREATION_DATE,
      direction: SortingDirectionUtil.DESC,
      [StatueApiSearchFields.QUERY]: 'iron',
      [StatueApiSearchFields.MAKER_ID]: '1',
      [StatueApiSearchFields.SCALE_ID]: '2',
    });

    expect(Object.fromEntries(receivedQuery)).toEqual({
      page: '2',
      size: '24',
      sorting_fields: 'CREATION_DATE',
      direction: 'DESC',
      q: 'iron',
      makerId: '1',
      scaleId: '2',
    });
  });
});

describe('addStatue', () => {
  it('creates a statue from only its name', async () => {
    const result = await statueService.addStatue({
      name: 'Loki',
      categoryId: null,
      makerId: null,
      scaleId: null,
      collectionIds: [defaultCollectionIdOf(SectionUtil.STATUES)],
    });

    expect(result.success).toBe(true);
    expect(result.data).toMatchObject({
      name: 'Loki',
      maker: null,
      scale: null,
      category: null,
      collections: [{ name: 'Owned' }],
    });
  });

  it('returns the 400 envelope for a maker of no statue list', async () => {
    const result = await statueService.addStatue({
      name: 'Loki',
      categoryId: null,
      makerId: UNKNOWN_ID,
      scaleId: null,
      collectionIds: [defaultCollectionIdOf(SectionUtil.STATUES)],
    });

    expect(result).toMatchObject({ success: false, error: { statusCode: 400 } });
  });

  it('returns the 400 envelope, saying why, for a statue in no collection', async () => {
    const result = await statueService.addStatue({
      name: 'Loki',
      categoryId: null,
      makerId: null,
      scaleId: null,
      collectionIds: [],
    });

    expect(result).toMatchObject({
      success: false,
      error: { statusCode: 400, issues: [{ path: '/collectionIds', message: 'Pick at least one collection' }] },
    });
  });

  it('returns the 400 envelope for a collection of another section', async () => {
    const result = await statueService.addStatue({
      name: 'Loki',
      categoryId: null,
      makerId: null,
      scaleId: null,
      collectionIds: [defaultCollectionIdOf(SectionUtil.FUNKO)],
    });

    expect(result).toMatchObject({ success: false, error: { statusCode: 400 } });
  });
});

describe('copies and patches', () => {
  it('refuses copy details an item could not hold', async () => {
    const result = await statueService.addStatue({
      name: 'Loki',
      categoryId: null,
      makerId: null,
      scaleId: null,
      collectionIds: [defaultCollectionIdOf(SectionUtil.STATUES)],
      // Not a schema the service sends, but what the API must refuse: a quantity above its cap.
      ...({ copies: { quantity: 1001 } } as object),
    });

    expect(result).toMatchObject({ success: false, error: { statusCode: 400 } });
  });

  it('refuses collectionIds on a patch: copies change through collection items', async () => {
    const [statue] = (await statueService.getStatues({ pagination: { page: '1', size: '1' } })).data;

    const result = await statueService.updateStatue(statue?.id ?? 0, {
      name: 'Renamed',
      ...({ collectionIds: [defaultCollectionIdOf(SectionUtil.STATUES)] } as object),
    });

    expect(result).toMatchObject({ success: false, error: { statusCode: 400 } });
  });
});

describe('deleteStatue', () => {
  it('sends force=true when asked and answers 404 for an unknown statue', async () => {
    let receivedForce: string | null = null;
    server.events.on('request:start', ({ request }) => {
      receivedForce = new URL(request.url).searchParams.get('force');
    });

    const result = await statueService.deleteStatue(UNKNOWN_ID, { force: true });

    server.events.removeAllListeners();
    expect(receivedForce).toBe('true');
    expect(result).toMatchObject({ success: false, error: { statusCode: 404 } });
  });
});
