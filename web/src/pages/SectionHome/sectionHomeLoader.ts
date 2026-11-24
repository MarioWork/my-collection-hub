import type { LoaderFunctionArgs } from 'react-router';
import { SECTION_RECENT_ENTRIES } from '@api/recentEntries';
import { sectionContext } from '@application/routes/sectionMiddleware';
import statsService from '@services/statsService/statsService';

// The section's totals and its newest entries, each asked for by section.
export async function loader({ context }: LoaderFunctionArgs) {
  const section = context.get(sectionContext);

  const [stats, recentEntries] = await Promise.all([statsService.getStats(section), SECTION_RECENT_ENTRIES[section]()]);

  return { section, stats, recentEntries };
}
