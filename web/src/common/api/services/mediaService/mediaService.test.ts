import { http, HttpResponse } from 'msw/http';
import { SectionUtil, SortingDirectionUtil } from '@app-types/utility';
import { server, TEST_BASE_API_URL } from '@mocks/server';
import { defaultCollectionIdOf } from '@test-utils/mockRows';
import mediaService, { MediaApiSearchFields, MediaApiSortingFields } from './mediaService';

const UNKNOWN_ID = 999;

const EMPTY_TITLE = { categoryId: null, type: null, format: null, platformId: null, year: null };

describe('getMediaTitles', () => {
  it('sends the page, the sort and the filters under their wire names', async () => {
    let receivedQuery = new URLSearchParams();
    server.use(
      http.get(`${TEST_BASE_API_URL}/media`, ({ request }) => {
        receivedQuery = new URL(request.url).searchParams;

        return HttpResponse.json({ data: [], currentPage: 2, totalResultNumber: 0 });
      }),
    );

    await mediaService.getMediaTitles({
      pagination: { page: '2', size: '24' },
      sortingField: MediaApiSortingFields.YEAR,
      direction: SortingDirectionUtil.DESC,
      [MediaApiSearchFields.QUERY]: 'alien',
      [MediaApiSearchFields.TYPE]: 'MOVIE,GAME',
      [MediaApiSearchFields.FORMAT]: 'UHD_4K',
      [MediaApiSearchFields.PLATFORM_ID]: '1',
    });

    expect(Object.fromEntries(receivedQuery)).toEqual({
      page: '2',
      size: '24',
      sorting_fields: 'YEAR',
      direction: 'DESC',
      q: 'alien',
      type: 'MOVIE,GAME',
      format: 'UHD_4K',
      platformId: '1',
    });
  });
});

describe('addMediaTitle', () => {
  it('creates a title from only its name', async () => {
    const result = await mediaService.addMediaTitle({
      name: 'Blade Runner',
      ...EMPTY_TITLE,
      collectionIds: [defaultCollectionIdOf(SectionUtil.MEDIA)],
    });

    expect(result.success).toBe(true);
    expect(result.data).toMatchObject({ name: 'Blade Runner', type: null, platform: null, year: null });
  });

  it('returns the 400 envelope for a platform of no Media list', async () => {
    const result = await mediaService.addMediaTitle({
      name: 'Zelda',
      ...EMPTY_TITLE,
      platformId: UNKNOWN_ID,
      collectionIds: [defaultCollectionIdOf(SectionUtil.MEDIA)],
    });

    expect(result).toMatchObject({ success: false, error: { statusCode: 400 } });
  });
});

describe('deleteMediaTitle', () => {
  it('sends force=true when asked and answers 404 for an unknown title', async () => {
    let receivedForce: string | null = null;
    server.events.on('request:start', ({ request }) => {
      receivedForce = new URL(request.url).searchParams.get('force');
    });

    const result = await mediaService.deleteMediaTitle(UNKNOWN_ID, { force: true });

    server.events.removeAllListeners();
    expect(receivedForce).toBe('true');
    expect(result).toMatchObject({ success: false, error: { statusCode: 404 } });
  });
});
