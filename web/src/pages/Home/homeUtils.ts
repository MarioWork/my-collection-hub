import type { RecentEntryUtil } from '@app-types/utility';
import { RECENT_ENTRIES_COUNT } from '@api/recentEntries';

// Every section's newest together, newest first, cut to what the page shows.
export function newestRecentEntries(perSection: RecentEntryUtil[][]): RecentEntryUtil[] {
  return perSection
    .flat()
    .sort((first, second) => second.createdAt.localeCompare(first.createdAt))
    .slice(0, RECENT_ENTRIES_COUNT);
}
