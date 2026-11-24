import { useMemo } from 'react';
import type { SectionPreferenceUtil } from '@app-types/utility';
import { useLocalStorage } from '@hooks/useLocalStorage';
import { parseSectionPreferences, serializeSectionPreferences } from '@utils/sectionPreferenceUtils';
import { SECTIONS_STORAGE_KEY } from '@utils/storageKeyUtils';

// Nothing saved yet: parseSectionPreferences turns it into the default (every section shown, in order).
const NOTHING_SAVED = '';

export type SectionPreferencesState = [SectionPreferenceUtil[], (preferences: SectionPreferenceUtil[]) => void];

// The Settings "Sections" preference: which sections show, and their order. Kept on this device, like the sidebar's.
export function useSectionPreferences(): SectionPreferencesState {
  const [stored, setStored] = useLocalStorage<string>(SECTIONS_STORAGE_KEY, NOTHING_SAVED);
  // Parsed once per stored value, so the sections stay the same array between renders: useSuggestions' effect
  // depends on them.
  const preferences = useMemo(() => parseSectionPreferences(stored), [stored]);

  const setPreferences = (next: SectionPreferenceUtil[]) => {
    setStored(serializeSectionPreferences(next));
  };

  return [preferences, setPreferences];
}
