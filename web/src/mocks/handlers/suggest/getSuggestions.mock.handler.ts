import { http, HttpResponse } from 'msw/http';
import { delay } from 'msw/utils/delay';
import type { SuggestApiModel, SuggestEntryApiModel } from '@app-types/models';
import { SectionUtil } from '@app-types/utility';
import { MOCK_DELAY } from '@mocks/handlers';
import { sectionRequired } from '@mocks/mockSections';
import { filterBooks } from '@mocks/handlers/book/bookSearchUtils';
import { filterFunkos } from '@mocks/handlers/funko/funkoSearchUtils';
import { filterGames } from '@mocks/handlers/game/gameSearchUtils';
import { filterLegoSets } from '@mocks/handlers/legoSet/legoSetSearchUtils';
import { filterTitles } from '@mocks/handlers/media/mediaSearchUtils';
import { filterStatues } from '@mocks/handlers/statue/statueSearchUtils';
import { relevance } from '@mocks/mockEntryFilters';
import { badRequest, toEntryDetails, toEntrySummary, VALIDATION_MESSAGE } from '@mocks/mockResponses';
import { mockStore } from '@mocks/mockStore';
import { inSection, isSection } from '@mocks/mockStoreUtils';
import type { MockEntryRow, MockNamedRow, MockSectionRow } from '@mocks/mockStore.type';
import { SUGGEST_QUERY_PARAM, SUGGEST_SECTION_PARAM } from '@services/suggestService/suggestService';
import { LIST_QUERY_PARAM } from '@utils/entryLinkUtils';

const ENTRY_LIMIT = 5;
const OTHER_LIMIT = 3;
const SECTION_SEPARATOR = ',';
// The API's cap on `q` (api/src/modules/suggest/suggest.schema.ts).
const QUERY_MAX_LENGTH = 100;

// One section's matching entries, found by its own list's filters, in its list's order.
type SectionSearch = (params: URLSearchParams) => MockEntryRow[];

type Named = MockNamedRow & MockSectionRow;

// The API's NAME sort: by name, then id.
function byName<Row extends MockNamedRow>(first: Row, second: Row): number {
  return first.name.localeCompare(second.name) || first.id - second.id;
}

// `?section=FUNKO,BOOKS`; undefined when it is missing or one is not a section (the API answers 400).
function requestedSections(searchParams: URLSearchParams): SectionUtil[] | undefined {
  const raw = searchParams.get(SUGGEST_SECTION_PARAM);

  if (raw === null || raw.trim() === '') return undefined;

  const sections = [...new Set(raw.split(SECTION_SEPARATOR).map((part) => part.trim()))];

  if (!sections.every(isSection)) return undefined;

  return sections;
}

// Each section's list search (`?q=` on its list, the same params). Funko's list sorts a search by relevance.
const SECTION_SEARCHES: Record<SectionUtil, SectionSearch> = {
  [SectionUtil.FUNKO]: (params) => {
    const query = (params.get(LIST_QUERY_PARAM) ?? '').toLowerCase();

    return [...filterFunkos(params)].sort(
      (first, second) =>
        relevance(first.name, query) - relevance(second.name, query) || first.name.localeCompare(second.name),
    );
  },
  [SectionUtil.STATUES]: (params) => [...filterStatues(params)].sort(byName),
  [SectionUtil.BOOKS]: (params) => [...filterBooks(params)].sort(byName),
  [SectionUtil.MEDIA]: (params) => [...filterTitles(params)].sort(byName),
  [SectionUtil.GAMES]: (params) => [...filterGames(params)].sort(byName),
  [SectionUtil.LEGO]: (params) => [...filterLegoSets(params)].sort(byName),
};

// One section's first few hits: each entry's summary and its section's details.
function entryHits(section: SectionUtil, query: string): SuggestEntryApiModel[] {
  const params = new URLSearchParams({ [LIST_QUERY_PARAM]: query });

  return SECTION_SEARCHES[section](params)
    .slice(0, ENTRY_LIMIT)
    .map((row) => ({ ...toEntrySummary(row), details: toEntryDetails(row) }));
}

// Like the API: the first few by name in each section whose name holds the query, section by section.
function namedHits(rows: Named[], sections: SectionUtil[], query: string) {
  const lowered = query.toLowerCase();

  return sections.flatMap((section) =>
    inSection(rows, section)
      .filter((row) => row.name.toLowerCase().includes(lowered))
      .sort(byName)
      .slice(0, OTHER_LIMIT)
      .map(({ id, name }) => ({ id, section, name })),
  );
}

export default (baseUrl: string) => [
  http.get(`${baseUrl}/suggest`, async ({ request }) => {
    await delay(MOCK_DELAY);

    const searchParams = new URL(request.url).searchParams;
    const query = (searchParams.get(SUGGEST_QUERY_PARAM) ?? '').trim();
    const sections = requestedSections(searchParams);
    const isQueryValid = query.length > 0 && query.length <= QUERY_MAX_LENGTH;

    if (!sections) return sectionRequired();
    if (!isQueryValid) return badRequest(VALIDATION_MESSAGE);

    const body: SuggestApiModel = {
      entries: sections.flatMap((section) => entryHits(section, query)),
      categories: namedHits(mockStore.categories, sections, query),
      series: namedHits(mockStore.series, sections, query),
      collections: namedHits(mockStore.collections, sections, query),
      tags: namedHits(mockStore.tags, sections, query),
    };

    return HttpResponse.json(body);
  }),
];
