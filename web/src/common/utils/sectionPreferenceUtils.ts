import type { SectionMoveUtil, SectionPreferenceUtil, SectionUtil } from '@app-types/utility';
import { LIVE_SECTIONS } from './sectionUtils';

// Every section shown, in the app's own order: what a new browser starts with.
export const DEFAULT_SECTION_PREFERENCES: SectionPreferenceUtil[] = LIVE_SECTIONS.map((section) => ({
  section,
  isShown: true,
}));

function isLiveSection(value: unknown): value is SectionUtil {
  return LIVE_SECTIONS.some((section) => section === value);
}

// A stored row that names a live section: anything else (an old or hand-edited value) is dropped.
function isStoredPreference(value: unknown): value is SectionPreferenceUtil {
  if (typeof value !== 'object' || value === null) return false;

  const { section, isShown } = value as Record<string, unknown>;

  return isLiveSection(section) && typeof isShown === 'boolean';
}

function readJson(stored: string): unknown {
  try {
    return JSON.parse(stored);
  } catch {
    return null;
  }
}

// The saved preference, made whole: known sections once each in their saved order, any section missing from it at the
// end (shown), and never every section hidden. Anything unreadable gives the default.
export function parseSectionPreferences(stored: string | null): SectionPreferenceUtil[] {
  const parsed = stored === null ? null : readJson(stored);

  if (!Array.isArray(parsed)) return DEFAULT_SECTION_PREFERENCES;

  const saved = parsed.filter(isStoredPreference).filter((preference, index, all) => {
    const firstIndex = all.findIndex((other) => other.section === preference.section);

    return firstIndex === index;
  });
  const missing = DEFAULT_SECTION_PREFERENCES.filter(
    (preference) => !saved.some((other) => other.section === preference.section),
  );
  const preferences = [...saved, ...missing];
  const isAnyShown = preferences.some((preference) => preference.isShown);

  if (!isAnyShown) return DEFAULT_SECTION_PREFERENCES;

  return preferences.map(({ section, isShown }) => ({ section, isShown }));
}

export function serializeSectionPreferences(preferences: SectionPreferenceUtil[]): string {
  return JSON.stringify(preferences);
}

// The sections to list, in the chosen order.
export function visibleSectionsOf(preferences: SectionPreferenceUtil[]): SectionUtil[] {
  return preferences.filter((preference) => preference.isShown).map((preference) => preference.section);
}

// The one section still shown: it cannot be hidden, so something is always listed.
export function isLastShownSection(preferences: SectionPreferenceUtil[], section: SectionUtil): boolean {
  const visibleSections = visibleSectionsOf(preferences);

  return visibleSections.length === 1 && visibleSections[0] === section;
}

// The section moved one place up or down, staying put at either end.
export function moveSection(
  preferences: SectionPreferenceUtil[],
  section: SectionUtil,
  move: SectionMoveUtil,
): SectionPreferenceUtil[] {
  const from = preferences.findIndex((preference) => preference.section === section);
  const to = Math.min(Math.max(from + move, 0), preferences.length - 1);

  if (from === -1 || from === to) return preferences;

  const reordered = preferences.filter((preference) => preference.section !== section);
  reordered.splice(to, 0, preferences[from]);

  return reordered;
}

// The section shown or hidden in its place. Hiding the last shown one changes nothing.
export function setSectionShown(
  preferences: SectionPreferenceUtil[],
  section: SectionUtil,
  isShown: boolean,
): SectionPreferenceUtil[] {
  const isRefused = !isShown && isLastShownSection(preferences, section);

  if (isRefused) return preferences;

  return preferences.map((preference) => (preference.section === section ? { section, isShown } : preference));
}
