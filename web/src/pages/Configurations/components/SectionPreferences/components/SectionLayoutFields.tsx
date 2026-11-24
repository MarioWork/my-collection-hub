import { Grid3x3, LayoutGrid, List } from 'lucide-react';
import type { SegmentedOption } from '@components/SegmentedToggle';
import { CollectionLayoutUtil, EntryLayoutUtil } from '@app-types/utility';
import { useCollectionLayout } from '@hooks/useCollectionLayout';
import { useEntryLayout } from '@hooks/useEntryLayout';
import { useItemLayout } from '@hooks/useItemLayout';
import { useSection } from '@hooks/useSection';
import { SECTION_ENTRY_LAYOUTS } from '@utils/layoutUtils';
import { SECTION_ENTRY_LABELS } from '@utils/sectionUtils';
import LayoutRow from '@components/LayoutRow';

const ENTRY_LAYOUT_OPTIONS: SegmentedOption<EntryLayoutUtil>[] = [
  { value: EntryLayoutUtil.LARGE_GRID, label: 'Large grid', icon: LayoutGrid },
  { value: EntryLayoutUtil.SMALL_GRID, label: 'Small grid', icon: Grid3x3 },
  { value: EntryLayoutUtil.LIST, label: 'List', icon: List },
];

const COLLECTION_LAYOUT_OPTIONS: SegmentedOption<CollectionLayoutUtil>[] = [
  { value: CollectionLayoutUtil.GRID, label: 'Grid', icon: LayoutGrid },
  { value: CollectionLayoutUtil.LIST, label: 'List', icon: List },
];

// How each of the section's lists opens on this device: its entries, its collections, and the items inside a
// collection. The same saved choices as the layout menus on those pages, so changing either changes both.
function SectionLayoutFields() {
  const section = useSection();
  const entryLayout = useEntryLayout(section);
  const collectionLayout = useCollectionLayout(section);
  const itemLayout = useItemLayout(section);
  const entryOptions = ENTRY_LAYOUT_OPTIONS.filter((option) => SECTION_ENTRY_LAYOUTS[section].includes(option.value));

  return (
    <>
      <LayoutRow
        label={SECTION_ENTRY_LABELS[section]}
        options={entryOptions}
        value={entryLayout.layout}
        onChange={entryLayout.setLayout}
      />
      <LayoutRow
        label="Collections"
        options={COLLECTION_LAYOUT_OPTIONS}
        value={collectionLayout.layout}
        onChange={collectionLayout.setLayout}
      />
      <LayoutRow
        label="Inside a collection"
        options={ENTRY_LAYOUT_OPTIONS}
        value={itemLayout.layout}
        onChange={itemLayout.setLayout}
      />
    </>
  );
}

export default SectionLayoutFields;
