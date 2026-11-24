import { http, HttpResponse } from 'msw/http';
import { SectionUtil } from '@app-types/utility';
import { TEST_BASE_API_URL, server } from '@mocks/server';
import suggestService from './suggestService';

it('sends the query under q and the sections as one comma list under section', async () => {
  let receivedQuery = new URLSearchParams();
  server.use(
    http.get(`${TEST_BASE_API_URL}/suggest`, ({ request }) => {
      receivedQuery = new URL(request.url).searchParams;

      return HttpResponse.json({ entries: [], categories: [], series: [], collections: [], tags: [] });
    }),
  );

  await suggestService.getSuggestions('mar', [SectionUtil.FUNKO, SectionUtil.BOOKS]);

  expect(Object.fromEntries(receivedQuery)).toEqual({ q: 'mar', section: 'FUNKO,BOOKS' });
});

it('answers the funkos, categories, collections and tags from the mock store, each hit with its section', async () => {
  const result = await suggestService.getSuggestions('mar', [SectionUtil.FUNKO]);

  expect(result.entries.map((entry) => entry.name)).toContain('Mario');
  expect(result.entries.every((entry) => entry.section === SectionUtil.FUNKO)).toBe(true);
  expect(result.categories).toEqual([expect.objectContaining({ section: SectionUtil.FUNKO, name: 'Pop! Marvel' })]);
});

it('answers no funkos for sections without Funko', async () => {
  const result = await suggestService.getSuggestions('mar', [SectionUtil.BOOKS]);

  expect(result.entries.some((entry) => entry.section === SectionUtil.FUNKO)).toBe(false);
});

it('finds each section by its own fields, like its list search', async () => {
  const byAuthor = await suggestService.getSuggestions('pratchett', [SectionUtil.BOOKS]);
  const byMaker = await suggestService.getSuggestions('sideshow', [SectionUtil.STATUES]);
  const bySetNumber = await suggestService.getSuggestions('75192', [SectionUtil.LEGO]);

  const authorNames = byAuthor.entries.flatMap(({ details }) =>
    details.section === SectionUtil.BOOKS ? [details.author?.name] : [],
  );
  const makerNames = byMaker.entries.flatMap(({ details }) =>
    details.section === SectionUtil.STATUES ? [details.maker?.name] : [],
  );
  const setNumbers = bySetNumber.entries.flatMap(({ details }) =>
    details.section === SectionUtil.LEGO ? [details.setNumber] : [],
  );

  expect(authorNames).toContain('Terry Pratchett');
  expect(makerNames).toContain('Sideshow');
  expect(setNumbers).toEqual(['75192']);
});

it('is refused, like the API, for a section that does not exist or a blank query', async () => {
  // A section the types forbid, as an old link or a typo in the URL could still send.
  const unknownSection = 'COMICS' as SectionUtil;

  await expect(suggestService.getSuggestions('mar', [unknownSection])).rejects.toThrow();
  await expect(suggestService.getSuggestions('   ', [SectionUtil.FUNKO])).rejects.toThrow();
});
