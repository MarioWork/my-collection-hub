import { useLayoutPreference } from '@hooks/useLayoutPreference';
import { SectionListUtil, type SectionUtil } from '@app-types/utility';
import { sectionLayoutStorageKey } from '@utils/layoutUtils';

// How the items inside a section's collections are shown on this device. Set on a collection's page or on the
// section's Configurations page.
export function useItemLayout(section: SectionUtil) {
  return useLayoutPreference(sectionLayoutStorageKey(section, SectionListUtil.ITEMS));
}
