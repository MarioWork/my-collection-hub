import { http, HttpResponse } from 'msw/http';
import { SortingDirectionUtil } from '@app-types/utility';
import { TEST_BASE_API_URL, server } from '@mocks/server';
import imageService, { ImageApiSearchFields, ImageApiSortingFields } from './imageService';

const GROUP_PAGE_SIZE = '100';

describe('getImages', () => {
  it('sends the page, sort and filters under their wire names', async () => {
    let receivedQuery = new URLSearchParams();
    server.use(
      http.get(`${TEST_BASE_API_URL}/images`, ({ request }) => {
        receivedQuery = new URL(request.url).searchParams;

        return HttpResponse.json({ data: [], currentPage: 1, totalResultNumber: 0 });
      }),
    );

    await imageService.getImages({
      pagination: { page: '2', size: '25' },
      sortingField: ImageApiSortingFields.SIZE,
      direction: SortingDirectionUtil.DESC,
      [ImageApiSearchFields.QUERY]: 'eleven',
      [ImageApiSearchFields.HAS_ENTRY]: 'false',
    });

    expect(Object.fromEntries(receivedQuery)).toEqual({
      page: '2',
      size: '25',
      sorting_fields: 'SIZE',
      direction: 'DESC',
      q: 'eleven',
      hasEntry: 'false',
    });
  });

  it("keeps one section's images, without the loose file, and refuses an unknown section", async () => {
    const lego = await imageService.getImages({
      pagination: { page: '1', size: '100' },
      [ImageApiSearchFields.SECTION]: 'LEGO',
    });

    expect(lego.data.length).toBeGreaterThan(0);
    expect(lego.data.every((image) => image.entry?.section === 'LEGO')).toBe(true);
    await expect(
      imageService.getImages({ pagination: { page: '1', size: '100' }, [ImageApiSearchFields.SECTION]: 'COMICS' }),
    ).rejects.toMatchObject({ response: { status: 400 } });
  });

  it('lists the mock images, the loose file included', async () => {
    const response = await imageService.getImages({
      pagination: { page: '1', size: '100' },
      [ImageApiSearchFields.HAS_ENTRY]: 'false',
    });

    expect(response.data).toHaveLength(1);
    expect(response.data[0]?.entry).toBeNull();
  });
});

describe('getImageGroups', () => {
  it('sends the page, sort and filters under their wire names to the groups route', async () => {
    let receivedQuery = new URLSearchParams();
    server.use(
      http.get(`${TEST_BASE_API_URL}/images/groups`, ({ request }) => {
        receivedQuery = new URL(request.url).searchParams;

        return HttpResponse.json({ data: [], currentPage: 1, totalResultNumber: 0 });
      }),
    );

    await imageService.getImageGroups({
      pagination: { page: '3', size: '10' },
      sortingField: ImageApiSortingFields.NAME,
      direction: SortingDirectionUtil.ASC,
      [ImageApiSearchFields.QUERY]: 'vader',
      [ImageApiSearchFields.HAS_ENTRY]: 'true',
    });

    expect(Object.fromEntries(receivedQuery)).toEqual({
      page: '3',
      size: '10',
      sorting_fields: 'NAME',
      direction: 'ASC',
      q: 'vader',
      hasEntry: 'true',
    });
  });

  it('groups the mock images by entry with the loose file last', async () => {
    const firstPage = await imageService.getImageGroups({ pagination: { page: '1', size: GROUP_PAGE_SIZE } });
    const lastPage = String(Math.ceil(firstPage.totalResultNumber / Number(GROUP_PAGE_SIZE)));
    const response = await imageService.getImageGroups({ pagination: { page: lastPage, size: GROUP_PAGE_SIZE } });

    expect(response.data.at(-1)?.entry).toBeNull();
    expect(firstPage.data[0]?.imageCount).toBe(firstPage.data[0]?.images.length);
  });
});
