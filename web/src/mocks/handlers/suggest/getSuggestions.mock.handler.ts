import { http, HttpResponse } from 'msw/http';
import { delay } from 'msw/utils/delay';
import type { SuggestApiModel } from '@app-types/models';
import { MOCK_DELAY } from '@mocks/handlers';
import { filterFunkos, relevance } from '@mocks/handlers/funko/funkoSearchUtils';
import { entryRows } from '@mocks/mockEntries';
import { toEntrySummary, toFunkoSummary } from '@mocks/mockResponses';
import { SectionUtil } from '@app-types/utility';
import { mockStore } from '@mocks/mockStore';
import { inSection, sectionOrFunko } from '@mocks/mockStoreUtils';
import type { MockNamedRow, MockSectionRow } from '@mocks/mockStore.type';
import { SUGGEST_QUERY_PARAM, SUGGEST_SECTION_PARAM } from '@services/suggestService/suggestService';
import { FunkoApiSearchFields } from '@services/funkoService/funkoService';

const FUNKO_LIMIT = 5;
const ENTRY_LIMIT = 5;
const OTHER_LIMIT = 3;
const SECTION_SEPARATOR = ',';

// `?section=FUNKO,BOOKS`, or Funko when absent, as the API reads it.
function requestedSections(searchParams: URLSearchParams): SectionUtil[] {
  const raw = searchParams.get(SUGGEST_SECTION_PARAM);

  if (!raw) return [SectionUtil.FUNKO];

  return [...new Set(raw.split(SECTION_SEPARATOR).map(sectionOrFunko))];
}

export default (baseUrl: string) => [
  http.get(`${baseUrl}/suggest`, async ({ request }): Promise<HttpResponse<SuggestApiModel>> => {
    await delay(MOCK_DELAY);

    const searchParams = new URL(request.url).searchParams;
    const query = searchParams.get(SUGGEST_QUERY_PARAM) ?? '';
    const sections = requestedSections(searchParams);
    const lowered = query.toLowerCase();
    // Like the API: the first few by name in each section, in the order the sections were asked for.
    const byName = (rows: (MockNamedRow & MockSectionRow)[]) =>
      sections.flatMap((section) =>
        inSection(rows, section)
          .filter((row) => row.name.toLowerCase().includes(lowered))
          .slice(0, OTHER_LIMIT)
          .map(({ id, name }) => ({ id, section, name })),
      );
    const funkoParams = new URLSearchParams({ [FunkoApiSearchFields.QUERY]: query });
    const funkoMatches = sections.includes(SectionUtil.FUNKO) ? filterFunkos(funkoParams) : [];
    // The other sections' entries: every word in the name or the category, by name.
    const words = lowered.split(/\s+/).filter((word) => word.length > 0);
    const categoryName = (categoryId: number | null) =>
      mockStore.categories.find((category) => category.id === categoryId)?.name.toLowerCase() ?? '';
    const entryMatches = entryRows()
      .filter((entry) => entry.section !== SectionUtil.FUNKO && sections.includes(entry.section))
      .filter((entry) =>
        words.every((word) => entry.name.toLowerCase().includes(word) || categoryName(entry.categoryId).includes(word)),
      )
      .sort((first, second) => first.name.localeCompare(second.name) || first.id - second.id)
      .slice(0, ENTRY_LIMIT);

    return HttpResponse.json({
      funkos: funkoMatches
        .sort(
          (first, second) =>
            relevance(first.name, lowered) - relevance(second.name, lowered) || first.name.localeCompare(second.name),
        )
        .slice(0, FUNKO_LIMIT)
        .map(toFunkoSummary),
      entries: entryMatches.map(toEntrySummary),
      categories: byName(mockStore.categories),
      series: byName(mockStore.series),
      collections: byName(mockStore.collections),
      tags: byName(mockStore.tags),
    });
  }),
];
