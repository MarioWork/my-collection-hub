// The search bar's dropdown. Composes the other modules' services; it owns no table.
import { DEFAULT_PAGE } from '../../lib/pagination.ts';
import {
  BOOKS_SECTION,
  FUNKO_SECTION,
  LEGO_SECTION,
  MEDIA_SECTION,
  STATUES_SECTION,
  type Section,
} from '../../lib/sections.ts';
import { getBooks } from '../books/books.service.ts';
import { getCategories } from '../categories/categories.service.ts';
import { getCollections } from '../collections/basics/basics.service.ts';
import { getFunkos } from '../funkos/basics/basics.service.ts';
import { getLegoSets } from '../lego/lego.service.ts';
import { getMediaTitles } from '../media/media.service.ts';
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
const ENTRY_PAGE = {
  page: DEFAULT_PAGE,
  size: SUGGEST_ENTRY_LIMIT,
  direction: 'ASC',
  sorting_fields: 'NAME',
} as const;

type NamedSuggestions = Omit<SuggestResponse, 'entries'>;

// A category, series, collection or tag row as the other modules list it.
type NamedRow = { id: number; name: string };

// One section's matching entries, found by that section's own list search (`?q=`: its own fields too).
type EntrySearch = (q: string) => Promise<SuggestEntry[]>;

// Each section's search, mapped to its hit. Funko keeps its list's default order for a search: relevance.
const ENTRY_SEARCHES: Record<Section, EntrySearch> = {
  FUNKO: async (q) => {
    const { data } = await getFunkos({ q, page: DEFAULT_PAGE, size: SUGGEST_ENTRY_LIMIT, direction: 'ASC' });

    return data.map((funko) => ({
      section: FUNKO_SECTION,
      id: funko.id,
      name: funko.name,
      category: funko.category,
      primaryImage: funko.primaryImage,
      number: funko.number,
      type: funko.type,
      isChase: funko.isChase,
      exclusive: funko.exclusive,
      series: funko.series,
    }));
  },
  STATUES: async (q) => {
    const { data } = await getStatues({ ...ENTRY_PAGE, q });

    return data.map((statue) => ({
      section: STATUES_SECTION,
      id: statue.id,
      name: statue.name,
      category: statue.category,
      primaryImage: statue.primaryImage,
      maker: statue.maker,
      scale: statue.scale,
    }));
  },
  BOOKS: async (q) => {
    const { data } = await getBooks({ ...ENTRY_PAGE, q });

    return data.map((book) => ({
      section: BOOKS_SECTION,
      id: book.id,
      name: book.name,
      category: book.category,
      primaryImage: book.primaryImage,
      author: book.author,
      series: book.series,
      volumeNumber: book.volumeNumber,
      isbn: book.isbn,
      format: book.format,
    }));
  },
  MEDIA: async (q) => {
    const { data } = await getMediaTitles({ ...ENTRY_PAGE, q });

    return data.map((title) => ({
      section: MEDIA_SECTION,
      id: title.id,
      name: title.name,
      category: title.category,
      primaryImage: title.primaryImage,
      type: title.type,
      format: title.format,
      platform: title.platform,
      year: title.year,
    }));
  },
  LEGO: async (q) => {
    const { data } = await getLegoSets({ ...ENTRY_PAGE, q });

    return data.map((legoSet) => ({
      section: LEGO_SECTION,
      id: legoSet.id,
      name: legoSet.name,
      category: legoSet.category,
      primaryImage: legoSet.primaryImage,
      setNumber: legoSet.setNumber,
      year: legoSet.year,
    }));
  },
};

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
  const [entriesPerSection, namedPerSection] = await Promise.all([
    Promise.all(sections.map((section) => ENTRY_SEARCHES[section](q))),
    Promise.all(sections.map((section) => namedSuggestionsIn(section, q))),
  ]);

  return {
    entries: entriesPerSection.flat(),
    categories: namedPerSection.flatMap((named) => named.categories),
    series: namedPerSection.flatMap((named) => named.series),
    collections: namedPerSection.flatMap((named) => named.collections),
    tags: namedPerSection.flatMap((named) => named.tags),
  };
}
