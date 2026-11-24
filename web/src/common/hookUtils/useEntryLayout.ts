import { useLayoutPreference } from '@hooks/useLayoutPreference';
import { SectionListUtil, type SectionUtil } from '@app-types/utility';
import { SECTION_ENTRY_LAYOUTS, sectionLayoutStorageKey } from '@utils/layoutUtils';

// How a section's entries list is shown on this device, out of the layouts that section offers. Set on the list
// (Funko) or on the section's Configurations page.
export function useEntryLayout(section: SectionUtil) {
  return useLayoutPreference(sectionLayoutStorageKey(section, SectionListUtil.ENTRIES), SECTION_ENTRY_LAYOUTS[section]);
}
