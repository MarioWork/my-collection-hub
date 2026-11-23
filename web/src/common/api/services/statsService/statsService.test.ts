import { http, HttpResponse } from 'msw/http';
import { SectionUtil } from '@app-types/utility';
import { TEST_BASE_API_URL, server } from '@mocks/server';
import statsService from './statsService';

// The collections and the funkos in them: 20 of the mock seed's 30 funkos, two images each.
const OWN_FUNKO_COUNT = 20;
const OWN_IMAGE_COUNT = 40;
const CATEGORY_COUNT = 5;
const TAG_COUNT = 3;

it('asks for the section by name', async () => {
  let receivedQuery = new URLSearchParams();
  server.use(
    http.get(`${TEST_BASE_API_URL}/stats`, ({ request }) => {
      receivedQuery = new URL(request.url).searchParams;

      return HttpResponse.json({});
    }),
  );

  await statsService.getStats(SectionUtil.BOOKS);

  expect(Object.fromEntries(receivedQuery)).toEqual({ section: 'BOOKS' });
});

it('returns the totals of the Funko collections in the mock store', async () => {
  const stats = await statsService.getStats(SectionUtil.FUNKO);

  expect(stats).toMatchObject({
    funkoCount: OWN_FUNKO_COUNT,
    categoryCount: CATEGORY_COUNT,
    tagCount: TAG_COUNT,
    imageCount: OWN_IMAGE_COUNT,
  });
  expect(stats.collections.map((collection) => collection.name)).toEqual(['Owned', 'Wishlist']);
});

it('returns a section with no entries yet as zeros and its own Owned and Wishlist', async () => {
  const stats = await statsService.getStats(SectionUtil.BOOKS);

  expect(stats).toMatchObject({ funkoCount: 0, categoryCount: 0, imageCount: 0, byCategory: [] });
  expect(stats.collections.map((collection) => collection.name)).toEqual(['Owned', 'Wishlist']);
});
