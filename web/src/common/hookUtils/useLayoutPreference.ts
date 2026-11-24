import { useLocalStorage } from '@hooks/useLocalStorage';
import { EntryLayoutUtil } from '@app-types/utility';
import { DEFAULT_ENTRY_LAYOUT, LAYOUT_DENSITY_MAP } from '@utils/layoutUtils';

const EVERY_LAYOUT = Object.values(EntryLayoutUtil);

// The layout a list was last shown in, kept on this device under its own key. A stale or hand-edited value, or one
// this list does not offer (a table where only grids are), falls back to the large grid.
export function useLayoutPreference(storageKey: string, layouts: EntryLayoutUtil[] = EVERY_LAYOUT) {
  const [storedLayout, setLayout] = useLocalStorage<EntryLayoutUtil>(storageKey, DEFAULT_ENTRY_LAYOUT);
  const layout = layouts.includes(storedLayout) ? storedLayout : DEFAULT_ENTRY_LAYOUT;

  return { layout, density: LAYOUT_DENSITY_MAP[layout], setLayout };
}
