import { SectionListUtil, SectionUtil } from '@app-types/utility';
import { IMAGE_VIEW_STORAGE_KEY, sectionLayoutStorageKey } from './layoutUtils';
import { THEME_STORAGE_KEY } from './themeUtils';

// How the desktop sidebar opens (Settings); read by useSidebarStart.
export const SIDEBAR_START_STORAGE_KEY = 'collectionhub.sidebarStart';

// The same list's layout key in every section: an old app-wide layout becomes each section's starting value.
function everySectionKey(list: SectionListUtil): string[] {
  return Object.values(SectionUtil).map((section) => sectionLayoutStorageKey(section, list));
}

// The keys preferences had before, each with the keys it lives under now: renamed when the app became
// MyCollectionHub (issue #98), and the app-wide layouts split per section with the Images view renamed (issue #93).
// Moved in this order, and a key already saved is never overwritten, so the newer funko layout key wins over the
// older one when both exist.
const OLD_STORAGE_KEYS: [oldKey: string, newKeys: string[]][] = [
  ['funkos.theme', [THEME_STORAGE_KEY]],
  ['funkos.sidebarStart', [SIDEBAR_START_STORAGE_KEY]],
  ['collectionhub.funkoLayout', everySectionKey(SectionListUtil.ENTRIES)],
  ['funkos.layout', everySectionKey(SectionListUtil.ENTRIES)],
  ['collections.layout', everySectionKey(SectionListUtil.COLLECTIONS)],
  ['items.layout', everySectionKey(SectionListUtil.ITEMS)],
  ['images.view', [IMAGE_VIEW_STORAGE_KEY]],
];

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
    for (const [oldKey, newKeys] of OLD_STORAGE_KEYS) {
      moveStorageKey(oldKey, newKeys);
    }

    for (const obsoleteKey of OBSOLETE_STORAGE_KEYS) {
      window.localStorage.removeItem(obsoleteKey);
    }
  } catch {
    // Blocked storage: there is nothing saved to move.
  }
}
