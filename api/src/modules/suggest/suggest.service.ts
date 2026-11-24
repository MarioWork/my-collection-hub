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
const ENTRY_PAGE = { ...NAME_SORT, size: SUGGEST_ENTRY_LIMIT } as const;

type NamedSuggestions = Omit<SuggestResponse, 'entries'>;

// A category, series, collection or tag row as the other modules list it.
type NamedRow = { id: number; name: string };

// One section's matching entries, found by that section's own list search (`?q=`: its own fields too).
type EntrySearch = (q: string) => Promise<SuggestEntry[]>;

// Funko keeps its list's default order for a search: relevance.
async function funkoSuggestions(q: string): Promise<SuggestEntry[]> {
  const { data } = await getFunkos({ q, page: DEFAULT_PAGE, size: SUGGEST_ENTRY_LIMIT, direction: 'ASC' });

  return data.map(({ id, name, category, primaryImage, number, type, isChase, exclusive, series }) => ({
    section: FUNKO_SECTION,
    id,
    name,
    category,
    primaryImage,
    number,
    type,
    isChase,
    exclusive,
    series,
  }));
}

async function statueSuggestions(q: string): Promise<SuggestEntry[]> {
  const { data } = await getStatues({ ...ENTRY_PAGE, q });

  return data.map(({ id, name, category, primaryImage, maker, scale }) => ({
    section: STATUES_SECTION,
    id,
    name,
    category,
    primaryImage,
    maker,
    scale,
  }));
}

async function bookSuggestions(q: string): Promise<SuggestEntry[]> {
  const { data } = await getBooks({ ...ENTRY_PAGE, q });

  return data.map(({ id, name, category, primaryImage, author, series, volumeNumber, isbn, format }) => ({
    section: BOOKS_SECTION,
    id,
    name,
    category,
    primaryImage,
    author,
    series,
    volumeNumber,
    isbn,
    format,
  }));
}

async function mediaTitleSuggestions(q: string): Promise<SuggestEntry[]> {
  const { data } = await getMediaTitles({ ...ENTRY_PAGE, q });

  return data.map(({ id, name, category, primaryImage, type, format, platform, year }) => ({
    section: MEDIA_SECTION,
    id,
    name,
    category,
    primaryImage,
    type,
    format,
    platform,
    year,
  }));
}

async function legoSetSuggestions(q: string): Promise<SuggestEntry[]> {
  const { data } = await getLegoSets({ ...ENTRY_PAGE, q });

  return data.map(({ id, name, category, primaryImage, setNumber, year }) => ({
    section: LEGO_SECTION,
    id,
    name,
    category,
    primaryImage,
    setNumber,
    year,
  }));
}

// Each section's search, mapped to its hit (the fields its `SuggestEntrySchema` variant holds).
const ENTRY_SEARCHES: Record<Section, EntrySearch> = {
  FUNKO: funkoSuggestions,
  STATUES: statueSuggestions,
  BOOKS: bookSuggestions,
  MEDIA: mediaTitleSuggestions,
  LEGO: legoSetSuggestions,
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
