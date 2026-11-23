// The search bar's dropdown. Composes the other modules' services; it owns no table.
import { DEFAULT_PAGE } from '../../lib/pagination.ts';
import { getCategories } from '../categories/categories.service.ts';
import { getCollections } from '../collections/basics/basics.service.ts';
import type { FunkoResponse, FunkoSummary } from '../funkos/funkos.type.ts';
import { FUNKO_SECTION, type Section } from '../../lib/sections.ts';
import { getFunkos } from '../funkos/basics/basics.service.ts';
import { searchEntries } from '../entries/entries.service.ts';
import { getSeriesList } from '../series/series.service.ts';
import { getTags } from '../tags/tags.service.ts';
import {
  SUGGEST_ENTRY_LIMIT,
  SUGGEST_FUNKO_LIMIT,
  SUGGEST_OTHER_LIMIT,
  type SuggestQuery,
  type SuggestResponse,
} from './suggest.schema.ts';

// The first few by name, in one section.
const NAME_SORT = {
  page: DEFAULT_PAGE,
  size: SUGGEST_OTHER_LIMIT,
  direction: 'ASC',
  sorting_fields: 'NAME',
} as const;

function toSummary(funko: FunkoResponse): FunkoSummary {
  return {
    id: funko.id,
    name: funko.name,
    number: funko.number,
    type: funko.type,
    isChase: funko.isChase,
    exclusive: funko.exclusive,
    category: funko.category,
    series: funko.series,
    primaryImage: funko.primaryImage,
  };
}

type NamedSuggestions = Omit<SuggestResponse, 'funkos' | 'entries'>;

// A category, series, collection or tag row as the other modules list it.
type NamedRow = { id: number; name: string };

// One section's matching categories, series, collections and tags, each tagged with the section.
async function namedSuggestionsIn(section: Section, q: string): Promise<NamedSuggestions> {
  const query = { ...NAME_SORT, section, name: q };
  const [categoryPage, seriesPage, collectionPage, tagPage] = await Promise.all([
    getCategories(query),
    getSeriesList(query),
    getCollections(query),
    getTags(query),
  ]);

  const tagged = (rows: NamedRow[]) => rows.map(({ id, name }) => ({ id, section, name }));

  return {
    categories: tagged(categoryPage.data),
    series: tagged(seriesPage.data),
    collections: tagged(collectionPage.data),
    tags: tagged(tagPage.data),
  };
}

// Funko has its own search (`GET /funkos?q=`, every field); the other sections' entries match by name and category.
async function funkoSuggestions(sections: Section[], q: string): Promise<FunkoSummary[]> {
  if (!sections.includes(FUNKO_SECTION)) return [];

  const funkoPage = await getFunkos({ q, page: DEFAULT_PAGE, size: SUGGEST_FUNKO_LIMIT, direction: 'ASC' });

  return funkoPage.data.map(toSummary);
}

// Each requested section's matches, in the order the sections were asked for.
export async function getSuggestions({ q, section: sections }: SuggestQuery): Promise<SuggestResponse> {
  const otherSections = sections.filter((section) => section !== FUNKO_SECTION);
  const [funkos, entries, perSection] = await Promise.all([
    funkoSuggestions(sections, q),
    searchEntries(otherSections, q, SUGGEST_ENTRY_LIMIT),
    Promise.all(sections.map((section) => namedSuggestionsIn(section, q))),
  ]);

  return {
    funkos,
    entries,
    categories: perSection.flatMap((named) => named.categories),
    series: perSection.flatMap((named) => named.series),
    collections: perSection.flatMap((named) => named.collections),
    tags: perSection.flatMap((named) => named.tags),
  };
}
