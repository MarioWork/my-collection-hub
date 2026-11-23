import { http, HttpResponse } from 'msw/http';
import { SectionUtil } from '@app-types/utility';
import { TEST_BASE_API_URL, server } from '@mocks/server';
import suggestService from './suggestService';

it('sends the query under q and the sections as one comma list under section', async () => {
  let receivedQuery = new URLSearchParams();
  server.use(
    http.get(`${TEST_BASE_API_URL}/suggest`, ({ request }) => {
      receivedQuery = new URL(request.url).searchParams;

      return HttpResponse.json({ funkos: [], categories: [], series: [], collections: [], tags: [] });
    }),
  );

  await suggestService.getSuggestions('mar', [SectionUtil.FUNKO, SectionUtil.BOOKS]);

  expect(Object.fromEntries(receivedQuery)).toEqual({ q: 'mar', section: 'FUNKO,BOOKS' });
});

it('groups funkos, categories, collections and tags from the mock store, each named hit with its section', async () => {
  const result = await suggestService.getSuggestions('mar', [SectionUtil.FUNKO]);

  expect(result.funkos.map((funko) => funko.name)).toContain('Mario');
  expect(result.categories).toEqual([expect.objectContaining({ section: SectionUtil.FUNKO, name: 'Pop! Marvel' })]);
});

it('answers no funkos for sections without Funko', async () => {
  const result = await suggestService.getSuggestions('mar', [SectionUtil.BOOKS]);

  expect(result.funkos).toEqual([]);
});
