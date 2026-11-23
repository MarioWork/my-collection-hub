import { DEFAULT_FIRST_PAGE, SectionUtil, SortingDirectionUtil } from '@app-types/utility';
import funkoService, { FunkoApiSortingFields } from '@services/funkoService/funkoService';
import { RECENT_FUNKOS_PAGE_SIZE } from '@utils/funkoUtils';
import type { LiveSection } from '@utils/sectionUtils';
import type { RecentAdd } from './types';

// How many recent adds the Home page shows, across every section.
export const RECENT_ADDS_COUNT = Number(RECENT_FUNKOS_PAGE_SIZE);

async function recentFunkoAdds(): Promise<RecentAdd[]> {
  const response = await funkoService.getFunkos({
    pagination: { page: DEFAULT_FIRST_PAGE, size: RECENT_FUNKOS_PAGE_SIZE },
    sortingField: FunkoApiSortingFields.CREATION_DATE,
    direction: SortingDirectionUtil.DESC,
  });

  return response.data.map((funko) => ({
    section: SectionUtil.FUNKO,
    id: funko.id,
    createdAt: funko.createdAt,
    funko,
  }));
}

// Each live section's newest entries, from its own list endpoint. A new section adds its reader here.
export const SECTION_RECENT_ADDS: Record<LiveSection, () => Promise<RecentAdd[]>> = {
  [SectionUtil.FUNKO]: recentFunkoAdds,
};

// Every section's newest together, newest first, cut to what the page shows.
export function newestRecentAdds(perSection: RecentAdd[][]): RecentAdd[] {
  return perSection
    .flat()
    .sort((first, second) => second.createdAt.localeCompare(first.createdAt))
    .slice(0, RECENT_ADDS_COUNT);
}
