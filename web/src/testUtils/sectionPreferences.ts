import type { SectionPreferenceUtil, SectionUtil } from '@app-types/utility';
import { serializeSectionPreferences } from '@utils/sectionPreferenceUtils';
import { SECTIONS_STORAGE_KEY } from '@utils/storageKeyUtils';

// Saves the Settings "Sections" preference before a render: these sections shown, in this order, then these hidden.
// A section left out of both comes back shown at the end (parseSectionPreferences).
export function saveShownSections(shownSections: SectionUtil[], hiddenSections: SectionUtil[] = []): void {
  const preferences: SectionPreferenceUtil[] = [
    ...shownSections.map((section) => ({ section, isShown: true })),
    ...hiddenSections.map((section) => ({ section, isShown: false })),
  ];

  window.localStorage.setItem(SECTIONS_STORAGE_KEY, serializeSectionPreferences(preferences));
}
