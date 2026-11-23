import type { StatsApiModel } from '@app-types/models';
import type { SectionUtil } from '@app-types/utility';

// One section's card on the Home page: which section, and its totals.
export type SectionTotals = {
  section: SectionUtil;
  stats: StatsApiModel;
};
