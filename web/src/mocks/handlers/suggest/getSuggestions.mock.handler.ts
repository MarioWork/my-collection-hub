import { http, HttpResponse } from 'msw/http';
import { delay } from 'msw/utils/delay';
import type { SuggestApiModel, SuggestEntryApiModel } from '@app-types/models';
import { SectionUtil } from '@app-types/utility';
import { MOCK_DELAY } from '@mocks/handlers';
import { mockStore } from '@mocks/mockStore';
import { inSection, sectionOrFunko } from '@mocks/mockStoreUtils';
import type { MockNamedRow, MockSectionRow } from '@mocks/mockStore.type';
import { SUGGEST_QUERY_PARAM, SUGGEST_SECTION_PARAM } from '@services/suggestService/suggestService';
import { FunkoApiSearchFields } from '@services/funkoService/funkoService';
import { toBookModel, toFunkoSummary, toLegoSetModel, toMediaTitleModel, toStatueModel } from '@mocks/mockResponses';
import { filterBooks } from '@mocks/handlers/book/bookSearchUtils';
import { filterFunkos, relevance } from '@mocks/handlers/funko/funkoSearchUtils';
import { filterLegoSets } from '@mocks/handlers/legoSet/legoSetSearchUtils';
import { filterTitles } from '@mocks/handlers/media/mediaSearchUtils';
import { filterStatues } from '@mocks/handlers/statue/statueSearchUtils';

const ENTRY_LIMIT = 5;
const OTHER_LIMIT = 3;
const SECTION_SEPARATOR = ',';

// A row a section's list search answers: its name and id order it.
type MockListedRow = { id: number; name: string };

// One section's matching entries, found by its own list's filters, as its hits.
type SectionSearch = (params: URLSearchParams) => SuggestEntryApiModel[];

// `?section=FUNKO,BOOKS`, or Funko when absent, as the API reads it.
function requestedSections(searchParams: URLSearchParams): SectionUtil[] {
  const raw = searchParams.get(SUGGEST_SECTION_PARAM);

  if (!raw) return [SectionUtil.FUNKO];

  return [...new Set(raw.split(SECTION_SEPARATOR).map(sectionOrFunko))];
}

// The first few by name, as a section's list sorts them with NAME.
function firstByName<Row extends MockListedRow>(rows: Row[]): Row[] {
  return [...rows]
    .sort((first, second) => first.name.localeCompare(second.name) || first.id - second.id)
    .slice(0, ENTRY_LIMIT);
}

// Each section's list search (`?q=` on its list, the same params), then its first few as hits.
const SECTION_SEARCHES: Record<SectionUtil, SectionSearch> = {
  // Funko's list sorts a search by relevance.
  [SectionUtil.FUNKO]: (params) => {
    const query = (params.get(FunkoApiSearchFields.QUERY) ?? '').toLowerCase();

    return [...filterFunkos(params)]
      .sort(
        (first, second) =>
          relevance(first.name, query) - relevance(second.name, query) || first.name.localeCompare(second.name),
      )
      .slice(0, ENTRY_LIMIT)
      .map((row) => {
        const { id, name, category, primaryImage, number, type, isChase, exclusive, series } = toFunkoSummary(row);

        return {
          section: SectionUtil.FUNKO,
          id,
          name,
          category,
          primaryImage,
          number,
          type,
          isChase,
          exclusive,
          series,
        };
      });
  },
  [SectionUtil.STATUES]: (params) =>
    firstByName(filterStatues(params)).map((row) => {
      const { id, name, category, primaryImage, maker, scale } = toStatueModel(row);

      return { section: SectionUtil.STATUES, id, name, category, primaryImage, maker, scale };
    }),
  [SectionUtil.BOOKS]: (params) =>
    firstByName(filterBooks(params)).map((row) => {
      const { id, name, category, primaryImage, author, series, volumeNumber, isbn, format } = toBookModel(row);

      return {
        section: SectionUtil.BOOKS,
        id,
        name,
        category,
        primaryImage,
        author,
        series,
        volumeNumber,
        isbn,
        format,
      };
    }),
  [SectionUtil.MEDIA]: (params) =>
    firstByName(filterTitles(params)).map((row) => {
      const { id, name, category, primaryImage, type, format, platform, year } = toMediaTitleModel(row);

      return { section: SectionUtil.MEDIA, id, name, category, primaryImage, type, format, platform, year };
    }),
  [SectionUtil.LEGO]: (params) =>
    firstByName(filterLegoSets(params)).map((row) => {
      const { id, name, category, primaryImage, setNumber, year } = toLegoSetModel(row);

      return { section: SectionUtil.LEGO, id, name, category, primaryImage, setNumber, year };
    }),
};

export default (baseUrl: string) => [
  http.get(`${baseUrl}/suggest`, async ({ request }): Promise<HttpResponse<SuggestApiModel>> => {
    await delay(MOCK_DELAY);

    const searchParams = new URL(request.url).searchParams;
    const query = searchParams.get(SUGGEST_QUERY_PARAM) ?? '';
    const sections = requestedSections(searchParams);
    const lowered = query.toLowerCase();
    // Every section's list reads its search under the same name.
    const listParams = new URLSearchParams({ [FunkoApiSearchFields.QUERY]: query });
    // Like the API: the first few by name in each section, in the order the sections were asked for.
    const byName = (rows: (MockNamedRow & MockSectionRow)[]) =>
      sections.flatMap((section) =>
        inSection(rows, section)
          .filter((row) => row.name.toLowerCase().includes(lowered))
          .slice(0, OTHER_LIMIT)
          .map(({ id, name }) => ({ id, section, name })),
      );

    return HttpResponse.json({
      entries: sections.flatMap((section) => SECTION_SEARCHES[section](listParams)),
      categories: byName(mockStore.categories),
      series: byName(mockStore.series),
      collections: byName(mockStore.collections),
      tags: byName(mockStore.tags),
    });
  }),
];
