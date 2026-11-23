import type { LoaderFunctionArgs } from 'react-router';
import { getRecentFunkos } from '@api/recentFunkos';
import { sectionContext } from '@application/routes/sectionMiddleware';
import statsService from '@services/statsService/statsService';

// The section's totals (asked for by name) and its newest funkos.
export async function loader({ context }: LoaderFunctionArgs) {
  const section = context.get(sectionContext);

  const [stats, recentFunkos] = await Promise.all([statsService.getStats(section), getRecentFunkos()]);

  return { section, stats, recentFunkos };
}
