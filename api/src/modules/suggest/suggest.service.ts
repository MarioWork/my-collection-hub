// The search bar's dropdown. Composes the other modules' services; it owns no table.
import { DEFAULT_PAGE } from '../../lib/pagination.ts';
import type { Section } from '../../lib/sections.ts';
import { getBooks } from '../books/books.service.ts';
import { getCategories } from '../categories/categories.service.ts';
import { getCollections } from '../collections/basics/basics.service.ts';
import { getEntryDetails, getEntrySummaries } from '../entries/entries.service.ts';
import { getFunkos } from '../funkos/basics/basics.service.ts';
import { getLegoSets } from '../lego/lego.service.ts';
import { getMediaTitles } from '../media/media.service.ts';
import { getGames } from '../games/games.service.ts';
import { getSeriesList } from '../series/series.service.ts';
import { getStatues } from '../statues/statues.service.ts';
import { getTags } from '../tags/tags.service.ts';
import {
  SUGGEST_ENTRY_LIMIT,
  SUGGEST_OTHER_LIMIT,
  type SuggestEntry,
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

// The first few entries of a section's list search, by name.
const ENTRY_PAGE = { ...NAME_SORT, size: SUGGEST_ENTRY_LIMIT } as const;

type NamedSuggestions = Omit<SuggestResponse, 'entries'>;

// A category, series, collection or tag row as the other modules list it.
type NamedRow = { id: number; name: string };

// One section's matching entry ids, found by that section's own list search (`?q=`: its own fields too), in its
// list's order.
type EntrySearch = (q: string) => Promise<number[]>;

// A page of a section's list, by id.
type ListedPage = { data: { id: number }[] };

function idsOf({ data }: ListedPage): number[] {
  return data.map((row) => row.id);
}

// Each section's list search. Funko keeps its list's default order for a search: relevance; the others go by name.
const ENTRY_SEARCHES: Record<Section, EntrySearch> = {
  FUNKO: async (q) => idsOf(await getFunkos({ q, page: DEFAULT_PAGE, size: SUGGEST_ENTRY_LIMIT, direction: 'ASC' })),
  STATUES: async (q) => idsOf(await getStatues({ ...ENTRY_PAGE, q })),
  BOOKS: async (q) => idsOf(await getBooks({ ...ENTRY_PAGE, q })),
  MEDIA: async (q) => idsOf(await getMediaTitles({ ...ENTRY_PAGE, q })),
  GAMES: async (q) => idsOf(await getGames({ ...ENTRY_PAGE, q })),
  LEGO: async (q) => idsOf(await getLegoSets({ ...ENTRY_PAGE, q })),
};

// The requested sections' hits, section by section: each entry's summary and its section's details, read for all of
// them at once.
async function entrySuggestions(sections: Section[], q: string): Promise<SuggestEntry[]> {
  const idsPerSection = await Promise.all(sections.map((section) => ENTRY_SEARCHES[section](q)));
  const ids = idsPerSection.flat();
  const [summaries, details] = await Promise.all([getEntrySummaries(ids), getEntryDetails(ids)]);

  return ids.flatMap((id) => {
    const summary = summaries.get(id);
    const entryDetails = details.get(id);

    if (!summary || !entryDetails) return [];

    return [{ ...summary, details: entryDetails }];
  });
}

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

// Each requested section's matches, in the order the sections were asked for.
export async function getSuggestions({ q, section: sections }: SuggestQuery): Promise<SuggestResponse> {
  const [entries, namedPerSection] = await Promise.all([
    entrySuggestions(sections, q),
    Promise.all(sections.map((section) => namedSuggestionsIn(section, q))),
  ]);

  return {
    entries,
    categories: namedPerSection.flatMap((named) => named.categories),
    series: namedPerSection.flatMap((named) => named.series),
    collections: namedPerSection.flatMap((named) => named.collections),
    tags: namedPerSection.flatMap((named) => named.tags),
  };
}
