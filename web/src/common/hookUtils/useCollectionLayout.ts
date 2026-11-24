import { useLocalStorage } from '@hooks/useLocalStorage';
import { CollectionLayoutUtil, SectionListUtil, type SectionUtil } from '@app-types/utility';
import { sectionLayoutStorageKey } from '@utils/layoutUtils';

// How a section's Collections page is shown on this device. Anything but the list (an old or hand-edited value)
// shows the grid. Set on the page or on the section's Configurations page.
export function useCollectionLayout(section: SectionUtil) {
  const [storedLayout, setLayout] = useLocalStorage<CollectionLayoutUtil>(
    sectionLayoutStorageKey(section, SectionListUtil.COLLECTIONS),
    CollectionLayoutUtil.GRID,
  );
  const isList = storedLayout === CollectionLayoutUtil.LIST;
  const layout = isList ? CollectionLayoutUtil.LIST : CollectionLayoutUtil.GRID;

  return { layout, setLayout };
}
