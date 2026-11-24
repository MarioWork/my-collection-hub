// @vitest-environment jsdom
import { moveOldStorageKeys } from './storageKeyUtils';

const OLD_TO_NEW_KEYS = [
  ['funkos.theme', 'collectionhub.theme'],
  ['funkos.sidebarStart', 'collectionhub.sidebarStart'],
  ['funkos.layout', 'collectionhub.funkoLayout'],
];

beforeEach(() => {
  window.localStorage.clear();
});

describe('moveOldStorageKeys', () => {
  it.each(OLD_TO_NEW_KEYS)('moves the value saved under %s to %s', (oldKey, newKey) => {
    window.localStorage.setItem(oldKey, 'dark');

    moveOldStorageKeys();

    expect(window.localStorage.getItem(newKey)).toBe('dark');
    expect(window.localStorage.getItem(oldKey)).toBeNull();
  });

  it('keeps a value already saved under the new key', () => {
    window.localStorage.setItem('funkos.theme', 'dark');
    window.localStorage.setItem('collectionhub.theme', 'light');

    moveOldStorageKeys();

    expect(window.localStorage.getItem('collectionhub.theme')).toBe('light');
    expect(window.localStorage.getItem('funkos.theme')).toBeNull();
  });

  it('leaves the new key empty when nothing was saved before', () => {
    moveOldStorageKeys();

    expect(window.localStorage.getItem('collectionhub.theme')).toBeNull();
  });

  it('does nothing when storage is blocked', () => {
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new Error('blocked');
    });

    expect(() => moveOldStorageKeys()).not.toThrow();
  });
});
