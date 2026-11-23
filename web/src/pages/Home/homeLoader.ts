import type { LiveSectionUtil } from '@app-types/utility';
import statsService from '@services/statsService/statsService';
import { LIVE_SECTIONS } from '@utils/sectionUtils';
import { newestRecentAdds, SECTION_RECENT_ADDS } from './homeUtils';
import type { SectionTotals } from './types';

async function sectionTotalsOf(section: LiveSectionUtil): Promise<SectionTotals> {
  const stats = await statsService.getStats(section);

  return { section, stats };
}

// Every live section's totals and newest entries, each asked for by section, the recent adds merged newest first.
export async function loader() {
  const [sectionTotals, recentPerSection] = await Promise.all([
    Promise.all(LIVE_SECTIONS.map(sectionTotalsOf)),
    Promise.all(LIVE_SECTIONS.map((section) => SECTION_RECENT_ADDS[section]())),
  ]);

  return { sectionTotals, recentAdds: newestRecentAdds(recentPerSection) };
}
