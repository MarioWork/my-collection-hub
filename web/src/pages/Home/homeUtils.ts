import { DEFAULT_FIRST_PAGE, SectionUtil, SortingDirectionUtil, type LiveSectionUtil } from '@app-types/utility';
import { getRecentFunkos } from '@api/recentFunkos';
import statueService, { StatueApiSortingFields } from '@services/statueService/statueService';
import { RECENT_FUNKOS_PAGE_SIZE } from '@utils/funkoUtils';
import type { RecentAdd } from './types';

// How many recent adds the Home page shows, across every section.
export const RECENT_ADDS_COUNT = Number(RECENT_FUNKOS_PAGE_SIZE);

async function recentFunkoAdds(): Promise<RecentAdd[]> {
  const funkos = await getRecentFunkos();

  return funkos.map((funko) => ({
    section: SectionUtil.FUNKO,
    id: funko.id,
    createdAt: funko.createdAt,
    funko,
  }));
}

async function recentStatueAdds(): Promise<RecentAdd[]> {
  const response = await statueService.getStatues({
    pagination: { page: DEFAULT_FIRST_PAGE, size: RECENT_FUNKOS_PAGE_SIZE },
    sortingField: StatueApiSortingFields.CREATION_DATE,
    direction: SortingDirectionUtil.DESC,
  });

  return response.data.map((statue) => ({
    section: SectionUtil.STATUES,
    id: statue.id,
    createdAt: statue.createdAt,
    statue,
  }));
}

// Each live section's newest entries, from its own list endpoint. A new section adds its reader here.
export const SECTION_RECENT_ADDS: Record<LiveSectionUtil, () => Promise<RecentAdd[]>> = {
  [SectionUtil.FUNKO]: recentFunkoAdds,
  [SectionUtil.STATUES]: recentStatueAdds,
};

// Every section's newest together, newest first, cut to what the page shows.
export function newestRecentAdds(perSection: RecentAdd[][]): RecentAdd[] {
  return perSection
    .flat()
    .sort((first, second) => second.createdAt.localeCompare(first.createdAt))
    .slice(0, RECENT_ADDS_COUNT);
}
