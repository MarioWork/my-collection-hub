import { SectionListUtil, SectionUtil } from '@app-types/utility';
import { sectionLayoutStorageKey } from './layoutUtils';
import { THEME_STORAGE_KEY } from './themeUtils';

// How the desktop sidebar opens (Settings); read by useSidebarStart.
export const SIDEBAR_START_STORAGE_KEY = 'collectionhub.sidebarStart';

// The same list's layout key in every section: an old app-wide layout becomes each section's starting value.
function everySectionKey(list: SectionListUtil): string[] {
  return Object.values(SectionUtil).map((section) => sectionLayoutStorageKey(section, list));
}

// The keys preferences had before, mapped to the keys they live under now: renamed when the app became
// MyCollectionHub (issue #98), and the app-wide layouts split per section (issue #93). The newer funko layout key
// comes before the older one, so the newer value wins when both are saved.
const OLD_STORAGE_KEY_MAP: Record<string, string[]> = {
  'funkos.theme': [THEME_STORAGE_KEY],
  'funkos.sidebarStart': [SIDEBAR_START_STORAGE_KEY],
  'collectionhub.funkoLayout': everySectionKey(SectionListUtil.ENTRIES),
  'funkos.layout': [sectionLayoutStorageKey(SectionUtil.FUNKO, SectionListUtil.ENTRIES)],
  'collections.layout': everySectionKey(SectionListUtil.COLLECTIONS),
  'items.layout': everySectionKey(SectionListUtil.ITEMS),
};

// What the Funko Add page remembered on this device before it started from the section's default collection
// (issue #93). Nothing reads them now.
const OBSOLETE_STORAGE_KEYS = ['add.collectionId', 'add.tagIds', 'add.categoryId'];

function moveStorageKey(oldKey: string, newKeys: string[]): void {
  const oldValue = window.localStorage.getItem(oldKey);

  if (oldValue === null) return;

  for (const newKey of newKeys) {
    const isNewKeySaved = window.localStorage.getItem(newKey) !== null;

    if (!isNewKeySaved) window.localStorage.setItem(newKey, oldValue);
  }

  window.localStorage.removeItem(oldKey);
}

// Runs once at start: a preference saved under an old key moves to its new ones, so nobody loses a setting, and
// keys nothing reads any more are dropped.
export function moveOldStorageKeys(): void {
  try {
    for (const [oldKey, newKeys] of Object.entries(OLD_STORAGE_KEY_MAP)) {
      moveStorageKey(oldKey, newKeys);
    }

    for (const obsoleteKey of OBSOLETE_STORAGE_KEYS) {
      window.localStorage.removeItem(obsoleteKey);
    }
  } catch {
    // Blocked storage: there is nothing saved to move.
  }
}
