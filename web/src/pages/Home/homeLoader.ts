import { DEFAULT_FIRST_PAGE, SortingDirectionUtil } from '@app-types/utility';
import funkoService, { FunkoApiSortingFields } from '@services/funkoService/funkoService';
import statsService from '@services/statsService/statsService';
import { RECENT_FUNKOS_PAGE_SIZE } from '@utils/funkoUtils';
import { LIVE_SECTIONS } from '@utils/sectionUtils';
import type { SectionTotals } from './types';

async function sectionTotalsOf(section: SectionTotals['section']): Promise<SectionTotals> {
  const stats = await statsService.getStats(section);

  return { section, stats };
}

// Every live section's totals (one request each, asked for by name) and the newest entries. Funko is the only
// section with entries so far, so its newest funkos are the recent adds.
export async function loader() {
  const [sectionTotals, recentResponse] = await Promise.all([
    Promise.all(LIVE_SECTIONS.map(sectionTotalsOf)),
    funkoService.getFunkos({
      pagination: { page: DEFAULT_FIRST_PAGE, size: RECENT_FUNKOS_PAGE_SIZE },
      sortingField: FunkoApiSortingFields.CREATION_DATE,
      direction: SortingDirectionUtil.DESC,
    }),
  ]);

  return { sectionTotals, recentFunkos: recentResponse.data };
}
