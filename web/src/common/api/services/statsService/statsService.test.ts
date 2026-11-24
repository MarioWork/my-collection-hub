import { http, HttpResponse } from 'msw/http';
import { SectionUtil } from '@app-types/utility';
import { TEST_BASE_API_URL, server } from '@mocks/server';
import statsService from './statsService';

// The collections and the funkos in them: all 30 of the mock seed's funkos, two images each.
const OWN_FUNKO_COUNT = 30;
const OWN_IMAGE_COUNT = 60;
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
    entryCount: OWN_FUNKO_COUNT,
    categoryCount: CATEGORY_COUNT,
    tagCount: TAG_COUNT,
    imageCount: OWN_IMAGE_COUNT,
  });
  expect(stats.collections.map((collection) => collection.name)).toEqual(['Owned', 'Wishlist']);
});
