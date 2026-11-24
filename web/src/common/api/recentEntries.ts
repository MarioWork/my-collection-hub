import { DEFAULT_FIRST_PAGE, SectionUtil, SortingDirectionUtil, type RecentEntryUtil } from '@app-types/utility';
import bookService, { BookApiSortingFields } from '@services/bookService/bookService';
import funkoService, { FunkoApiSortingFields } from '@services/funkoService/funkoService';
import legoSetService, { LegoSetApiSortingFields } from '@services/legoSetService/legoSetService';
import mediaService, { MediaApiSortingFields } from '@services/mediaService/mediaService';
import statueService, { StatueApiSortingFields } from '@services/statueService/statueService';

// How many of a section's newest entries a section's home shows, and the Home page asks each section for.
export const RECENT_ENTRIES_PAGE_SIZE = '12';

export const RECENT_ENTRIES_COUNT = Number(RECENT_ENTRIES_PAGE_SIZE);

const NEWEST_FIRST_PAGE = {
  pagination: { page: DEFAULT_FIRST_PAGE, size: RECENT_ENTRIES_PAGE_SIZE },
  direction: SortingDirectionUtil.DESC,
};

async function recentFunkos(): Promise<RecentEntryUtil[]> {
  const response = await funkoService.getFunkos({
    ...NEWEST_FIRST_PAGE,
    sortingField: FunkoApiSortingFields.CREATION_DATE,
  });

  return response.data.map((funko) => ({
    section: SectionUtil.FUNKO,
    id: funko.id,
    createdAt: funko.createdAt,
    item: funko,
  }));
}

async function recentStatues(): Promise<RecentEntryUtil[]> {
  const response = await statueService.getStatues({
    ...NEWEST_FIRST_PAGE,
    sortingField: StatueApiSortingFields.CREATION_DATE,
  });

  return response.data.map((statue) => ({
    section: SectionUtil.STATUES,
    id: statue.id,
    createdAt: statue.createdAt,
    item: statue,
  }));
}

async function recentMediaTitles(): Promise<RecentEntryUtil[]> {
  const response = await mediaService.getMediaTitles({
    ...NEWEST_FIRST_PAGE,
    sortingField: MediaApiSortingFields.CREATION_DATE,
  });

  return response.data.map((mediaTitle) => ({
    section: SectionUtil.MEDIA,
    id: mediaTitle.id,
    createdAt: mediaTitle.createdAt,
    item: mediaTitle,
  }));
}

async function recentLegoSets(): Promise<RecentEntryUtil[]> {
  const response = await legoSetService.getLegoSets({
    ...NEWEST_FIRST_PAGE,
    sortingField: LegoSetApiSortingFields.CREATION_DATE,
  });

  return response.data.map((legoSet) => ({
    section: SectionUtil.LEGO,
    id: legoSet.id,
    createdAt: legoSet.createdAt,
    item: legoSet,
  }));
}

async function recentBooks(): Promise<RecentEntryUtil[]> {
  const response = await bookService.getBooks({
    ...NEWEST_FIRST_PAGE,
    sortingField: BookApiSortingFields.CREATION_DATE,
  });

  return response.data.map((book) => ({
    section: SectionUtil.BOOKS,
    id: book.id,
    createdAt: book.createdAt,
    item: book,
  }));
}

// Each live section's newest entries, newest first, from its own list endpoint: a section's home shows its own, the
// Home page mixes them. A new section adds its reader here.
export const SECTION_RECENT_ENTRIES: Record<SectionUtil, () => Promise<RecentEntryUtil[]>> = {
  [SectionUtil.FUNKO]: recentFunkos,
  [SectionUtil.STATUES]: recentStatues,
  [SectionUtil.MEDIA]: recentMediaTitles,
  [SectionUtil.BOOKS]: recentBooks,
  [SectionUtil.LEGO]: recentLegoSets,
};
