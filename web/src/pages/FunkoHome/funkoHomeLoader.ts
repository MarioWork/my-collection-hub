import type { LoaderFunctionArgs } from 'react-router';
import { DEFAULT_FIRST_PAGE, SortingDirectionUtil } from '@app-types/utility';
import { sectionContext } from '@application/routes/sectionMiddleware';
import funkoService, { FunkoApiSortingFields } from '@services/funkoService/funkoService';
import statsService from '@services/statsService/statsService';
import { RECENT_FUNKOS_PAGE_SIZE } from '@utils/funkoUtils';

// The section's totals (asked for by name) and its newest funkos.
export async function loader({ context }: LoaderFunctionArgs) {
  const section = context.get(sectionContext);

  const [stats, recentResponse] = await Promise.all([
    statsService.getStats(section),
    funkoService.getFunkos({
      pagination: { page: DEFAULT_FIRST_PAGE, size: RECENT_FUNKOS_PAGE_SIZE },
      sortingField: FunkoApiSortingFields.CREATION_DATE,
      direction: SortingDirectionUtil.DESC,
    }),
  ]);

  return { section, stats, recentFunkos: recentResponse.data };
}
