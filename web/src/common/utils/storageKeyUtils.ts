import { FUNKO_LAYOUT_STORAGE_KEY } from './layoutUtils';
import { THEME_STORAGE_KEY } from './themeUtils';

// How the desktop sidebar opens (Settings); read by useSidebarStart.
export const SIDEBAR_START_STORAGE_KEY = 'collectionhub.sidebarStart';

// The keys these preferences had before the app was MyCollectionHub (issue #98), mapped to their new names.
const OLD_STORAGE_KEY_MAP: Record<string, string> = {
  'funkos.theme': THEME_STORAGE_KEY,
  'funkos.sidebarStart': SIDEBAR_START_STORAGE_KEY,
  'funkos.layout': FUNKO_LAYOUT_STORAGE_KEY,
};

function moveStorageKey(oldKey: string, newKey: string): void {
  const oldValue = window.localStorage.getItem(oldKey);

  if (oldValue === null) return;

  const isNewKeySaved = window.localStorage.getItem(newKey) !== null;

  if (!isNewKeySaved) window.localStorage.setItem(newKey, oldValue);

  window.localStorage.removeItem(oldKey);
}

// Runs once at start: a preference saved under its old key moves to the new one, so nobody loses a setting.
export function moveOldStorageKeys(): void {
  try {
    for (const [oldKey, newKey] of Object.entries(OLD_STORAGE_KEY_MAP)) {
      moveStorageKey(oldKey, newKey);
    }
  } catch {
    // Blocked storage: there is nothing saved to move.
  }
}
