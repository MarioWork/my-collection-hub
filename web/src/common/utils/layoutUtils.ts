import { EntryGridDensityUtil, EntryLayoutUtil, ImageViewUtil, SectionListUtil, SectionUtil } from '@app-types/utility';

// The grid density each layout uses; the list has none.
export const LAYOUT_DENSITY_MAP: Record<EntryLayoutUtil, EntryGridDensityUtil | null> = {
  [EntryLayoutUtil.LARGE_GRID]: EntryGridDensityUtil.COMFORTABLE,
  [EntryLayoutUtil.SMALL_GRID]: EntryGridDensityUtil.COMPACT,
  [EntryLayoutUtil.LIST]: null,
};

export const DEFAULT_ENTRY_LAYOUT = EntryLayoutUtil.LARGE_GRID;

const GRID_LAYOUTS: EntryLayoutUtil[] = [EntryLayoutUtil.LARGE_GRID, EntryLayoutUtil.SMALL_GRID];

// The layouts each section's entries list offers. Only Funko has a table so far; the others are grids.
export const SECTION_ENTRY_LAYOUTS: Record<SectionUtil, EntryLayoutUtil[]> = {
  [SectionUtil.FUNKO]: [...GRID_LAYOUTS, EntryLayoutUtil.LIST],
  [SectionUtil.STATUES]: GRID_LAYOUTS,
  [SectionUtil.BOOKS]: GRID_LAYOUTS,
  [SectionUtil.MEDIA]: GRID_LAYOUTS,
  [SectionUtil.GAMES]: GRID_LAYOUTS,
  [SectionUtil.LEGO]: GRID_LAYOUTS,
};

// --- Each list's layout preference, kept on this device; the Configurations page and the list share it ----------

// One key per section and list ("collectionhub.statues.collectionsLayout"), so changing one section's layout never
// changes another's.
export function sectionLayoutStorageKey(section: SectionUtil, list: SectionListUtil): string {
  return `collectionhub.${section.toLowerCase()}.${list}Layout`;
}

// The Images page spans every section, so its view is one preference: the last view picked on the page.
export const IMAGE_VIEW_STORAGE_KEY = 'collectionhub.imagesView';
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
