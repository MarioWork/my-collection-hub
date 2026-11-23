import { DEFAULT_FIRST_PAGE, SectionUtil, SortingDirectionUtil, type LiveSectionUtil } from '@app-types/utility';
import { getRecentFunkos } from '@api/recentFunkos';
import legoSetService, { LegoSetApiSortingFields } from '@services/legoSetService/legoSetService';
import bookService, { BookApiSortingFields } from '@services/bookService/bookService';
import mediaService, { MediaApiSortingFields } from '@services/mediaService/mediaService';
import statueService, { StatueApiSortingFields } from '@services/statueService/statueService';
import type { RecentAdd } from './types';

// How many recent adds the Home page shows across every section, and asks each section for.
const RECENT_ADDS_PAGE_SIZE = '12';

export const RECENT_ADDS_COUNT = Number(RECENT_ADDS_PAGE_SIZE);

async function recentFunkoAdds(): Promise<RecentAdd[]> {
  const funkos = await getRecentFunkos();

  return funkos.map((funko) => ({ section: SectionUtil.FUNKO, id: funko.id, createdAt: funko.createdAt, item: funko }));
}

async function recentStatueAdds(): Promise<RecentAdd[]> {
  const response = await statueService.getStatues({
    pagination: { page: DEFAULT_FIRST_PAGE, size: RECENT_ADDS_PAGE_SIZE },
    sortingField: StatueApiSortingFields.CREATION_DATE,
    direction: SortingDirectionUtil.DESC,
  });

  return response.data.map((statue) => ({
    section: SectionUtil.STATUES,
    id: statue.id,
    createdAt: statue.createdAt,
    item: statue,
  }));
}

async function recentMediaAdds(): Promise<RecentAdd[]> {
  const response = await mediaService.getMediaTitles({
    pagination: { page: DEFAULT_FIRST_PAGE, size: RECENT_ADDS_PAGE_SIZE },
    sortingField: MediaApiSortingFields.CREATION_DATE,
    direction: SortingDirectionUtil.DESC,
  });

  return response.data.map((mediaTitle) => ({
    section: SectionUtil.MEDIA,
    id: mediaTitle.id,
    createdAt: mediaTitle.createdAt,
    item: mediaTitle,
  }));
}

async function recentLegoSetAdds(): Promise<RecentAdd[]> {
  const response = await legoSetService.getLegoSets({
    pagination: { page: DEFAULT_FIRST_PAGE, size: RECENT_ADDS_PAGE_SIZE },
    sortingField: LegoSetApiSortingFields.CREATION_DATE,
    direction: SortingDirectionUtil.DESC,
  });

  return response.data.map((legoSet) => ({
    section: SectionUtil.LEGO,
    id: legoSet.id,
    createdAt: legoSet.createdAt,
    item: legoSet,
  }));
}

async function recentBookAdds(): Promise<RecentAdd[]> {
  const response = await bookService.getBooks({
    pagination: { page: DEFAULT_FIRST_PAGE, size: RECENT_ADDS_PAGE_SIZE },
    sortingField: BookApiSortingFields.CREATION_DATE,
    direction: SortingDirectionUtil.DESC,
  });

  return response.data.map((book) => ({
    section: SectionUtil.BOOKS,
    id: book.id,
    createdAt: book.createdAt,
    item: book,
  }));
}

// Each live section's newest entries, from its own list endpoint. A new section adds its reader here.
export const SECTION_RECENT_ADDS: Record<LiveSectionUtil, () => Promise<RecentAdd[]>> = {
  [SectionUtil.FUNKO]: recentFunkoAdds,
  [SectionUtil.STATUES]: recentStatueAdds,
  [SectionUtil.MEDIA]: recentMediaAdds,
  [SectionUtil.BOOKS]: recentBookAdds,
  [SectionUtil.LEGO]: recentLegoSetAdds,
};

// Every section's newest together, newest first, cut to what the page shows.
export function newestRecentAdds(perSection: RecentAdd[][]): RecentAdd[] {
  return perSection
    .flat()
    .sort((first, second) => second.createdAt.localeCompare(first.createdAt))
    .slice(0, RECENT_ADDS_COUNT);
}
