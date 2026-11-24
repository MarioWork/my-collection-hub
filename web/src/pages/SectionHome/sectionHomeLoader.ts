import type { LoaderFunctionArgs } from 'react-router';
import { recentEntriesOf } from '@api/recentEntries';
import { sectionContext } from '@application/routes/sectionMiddleware';
import statsService from '@services/statsService/statsService';

// The section's totals and its newest entries, each asked for by section.
export async function loader({ context }: LoaderFunctionArgs) {
  const section = context.get(sectionContext);

  const [stats, recentEntries] = await Promise.all([statsService.getStats(section), recentEntriesOf(section)]);

  return { section, stats, recentEntries };
}
