import { useMemo } from 'react';
import type { SectionUtil } from '@app-types/utility';
import { useSectionPreferences } from '@hooks/useSectionPreferences';
import { visibleSectionsOf } from '@utils/sectionPreferenceUtils';

// The sections to list, in the order chosen in Settings: the one source for the sidebar, the phone menu and bottom
// bar, the Home cards and recent adds, and the search. A hidden section's pages stay reachable by URL.
export function useVisibleSections(): SectionUtil[] {
  const [preferences] = useSectionPreferences();

  // The same array while the preference holds: useSuggestions' effect depends on it.
  return useMemo(() => visibleSectionsOf(preferences), [preferences]);
}
