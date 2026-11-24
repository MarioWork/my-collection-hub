import { EntryGridDensityUtil, EntryLayoutUtil, ImageViewUtil } from '@app-types/utility';

// The grid density each layout uses; the list has none.
export const LAYOUT_DENSITY_MAP: Record<EntryLayoutUtil, EntryGridDensityUtil | null> = {
  [EntryLayoutUtil.LARGE_GRID]: EntryGridDensityUtil.COMFORTABLE,
  [EntryLayoutUtil.SMALL_GRID]: EntryGridDensityUtil.COMPACT,
  [EntryLayoutUtil.LIST]: null,
};

export const DEFAULT_ENTRY_LAYOUT = EntryLayoutUtil.LARGE_GRID;

// --- Each list's layout preference, kept on this device; Settings → Layouts and the page share it ---------------

export const FUNKO_LAYOUT_STORAGE_KEY = 'collectionhub.funkoLayout';

export const COLLECTION_LAYOUT_STORAGE_KEY = 'collections.layout';

export const IMAGE_VIEW_STORAGE_KEY = 'images.view';
export const DEFAULT_IMAGE_VIEW = ImageViewUtil.ENTRIES;

function isImageView(value: string | null): value is ImageViewUtil {
  return value === ImageViewUtil.IMAGES || value === ImageViewUtil.ENTRIES;
}

// The Images view saved on this device, for the loader (which runs outside React). Storage may be blocked.
export function readStoredImageView(): ImageViewUtil {
  try {
    const stored = window.localStorage.getItem(IMAGE_VIEW_STORAGE_KEY);

    return isImageView(stored) ? stored : DEFAULT_IMAGE_VIEW;
  } catch {
    return DEFAULT_IMAGE_VIEW;
  }
}
