// @vitest-environment jsdom
import { moveOldStorageKeys } from './storageKeyUtils';

const OLD_TO_NEW_KEYS = [
  ['funkos.theme', 'collectionhub.theme'],
  ['funkos.sidebarStart', 'collectionhub.sidebarStart'],
  ['images.view', 'collectionhub.imagesView'],
];

// The layouts that were one setting for the whole app, each now kept by every section.
const GLOBAL_TO_SECTION_KEYS = [
  ['collectionhub.funkoLayout', 'entriesLayout'],
  ['funkos.layout', 'entriesLayout'],
  ['collections.layout', 'collectionsLayout'],
  ['items.layout', 'itemsLayout'],
];

const SECTION_KEY_PREFIXES = ['funko', 'statues', 'books', 'media', 'lego'];

const OLD_ADD_KEYS = ['add.collectionId', 'add.tagIds', 'add.categoryId'];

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

  it.each(GLOBAL_TO_SECTION_KEYS)('gives every section the layout saved under %s', (oldKey, listKey) => {
    window.localStorage.setItem(oldKey, 'list');

    moveOldStorageKeys();

    for (const section of SECTION_KEY_PREFIXES) {
      expect(window.localStorage.getItem(`collectionhub.${section}.${listKey}`)).toBe('list');
    }
    expect(window.localStorage.getItem(oldKey)).toBeNull();
  });

  it('prefers the newer funko layout key when both were saved', () => {
    window.localStorage.setItem('funkos.layout', 'list');
    window.localStorage.setItem('collectionhub.funkoLayout', 'small-grid');

    moveOldStorageKeys();

    expect(window.localStorage.getItem('collectionhub.funko.entriesLayout')).toBe('small-grid');
    expect(window.localStorage.getItem('funkos.layout')).toBeNull();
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

  it.each(OLD_ADD_KEYS)('drops %s, which nothing reads any more', (oldKey) => {
    window.localStorage.setItem(oldKey, '1');

    moveOldStorageKeys();

    expect(window.localStorage.getItem(oldKey)).toBeNull();
  });

  it('does nothing when storage is blocked', () => {
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new Error('blocked');
    });

    expect(() => moveOldStorageKeys()).not.toThrow();
  });
});
