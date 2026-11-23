import type { LiveSectionUtil } from '@app-types/utility';
import type { StatsApiModel } from '@app-types/models';

// One section's card on the Home page: which section, and its totals.
export type SectionTotals = {
  section: LiveSectionUtil;
  stats: StatsApiModel;
};
