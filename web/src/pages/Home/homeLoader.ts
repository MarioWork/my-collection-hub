import type { SectionUtil } from '@app-types/utility';
import statsService from '@services/statsService/statsService';
import { LIVE_SECTIONS } from '@utils/sectionUtils';
import { recentEntriesOf } from '@api/recentEntries';
import type { SectionTotals } from './types';

async function sectionTotalsOf(section: SectionUtil): Promise<SectionTotals> {
  const stats = await statsService.getStats(section);

  return { section, stats };
}

// Every live section's totals and newest entries, each asked for by section. The page keeps the shown ones
// (useHomeSections): the Settings preference lives in the browser, and changing it needs no reload.
export async function loader() {
  const [sectionTotals, recentPerSection] = await Promise.all([
    Promise.all(LIVE_SECTIONS.map(sectionTotalsOf)),
    Promise.all(LIVE_SECTIONS.map((section) => recentEntriesOf(section))),
  ]);

  return { sectionTotals, recentPerSection };
}
