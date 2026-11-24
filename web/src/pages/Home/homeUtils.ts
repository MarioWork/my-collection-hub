import type { RecentEntryUtil, SectionUtil } from '@app-types/utility';
import { RECENT_ENTRIES_COUNT } from '@api/recentEntries';

// The shown sections' newest together, newest first, cut to what the page shows.
export function newestRecentEntries(
  perSection: RecentEntryUtil[][],
  visibleSections: readonly SectionUtil[],
): RecentEntryUtil[] {
  return perSection
    .flat()
    .filter((recentEntry) => visibleSections.includes(recentEntry.section))
    .sort((first, second) => second.createdAt.localeCompare(first.createdAt))
    .slice(0, RECENT_ENTRIES_COUNT);
}
