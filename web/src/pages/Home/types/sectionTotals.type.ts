import type { StatsApiModel } from '@app-types/models';
import type { LiveSection } from '@utils/sectionUtils';

// One section's card on the Home page: which section, and its totals.
export type SectionTotals = {
  section: LiveSection;
  stats: StatsApiModel;
};
