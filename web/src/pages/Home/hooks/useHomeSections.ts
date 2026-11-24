import { useLoaderData } from 'react-router';
import type { LoaderDataUtil } from '@app-types/utility';
import { useVisibleSections } from '@hooks/useVisibleSections';
import type { loader } from '../homeLoader';
import { newestRecentEntries } from '../homeUtils';
import type { SectionTotals } from '../types';

// The loader's sections, kept to the shown ones in the Settings order: their cards, and their newest entries merged.
export function useHomeSections() {
  const { sectionTotals, recentPerSection } = useLoaderData<LoaderDataUtil<typeof loader>>();
  const visibleSections = useVisibleSections();

  const visibleSectionTotals = visibleSections
    .map((section) => sectionTotals.find((totals) => totals.section === section))
    .filter((totals): totals is SectionTotals => totals !== undefined);

  return {
    sectionTotals: visibleSectionTotals,
    recentEntries: newestRecentEntries(recentPerSection, visibleSections),
  };
}
