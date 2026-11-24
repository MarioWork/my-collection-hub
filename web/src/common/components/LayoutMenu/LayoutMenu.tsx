import { Grid3x3, LayoutGrid, List } from 'lucide-react';
import ViewMenu, { type ViewOption } from '@components/ViewMenu';
import { EntryLayoutUtil } from '@app-types/utility';

type Props = {
  value: EntryLayoutUtil;
  onChange: (layout: EntryLayoutUtil) => void;
  // The layouts this list offers; every one when left out. A section without a table offers only the grids.
  layouts?: EntryLayoutUtil[];
};

const EVERY_LAYOUT = Object.values(EntryLayoutUtil);

const LAYOUT_OPTIONS: ViewOption<EntryLayoutUtil>[] = [
  {
    value: EntryLayoutUtil.LARGE_GRID,
    label: 'Large grid',
    description: 'Big images, a few per row',
    icon: LayoutGrid,
  },
  { value: EntryLayoutUtil.SMALL_GRID, label: 'Small grid', description: 'More on screen at once', icon: Grid3x3 },
  { value: EntryLayoutUtil.LIST, label: 'List', description: 'A table with every detail', icon: List },
];

// Large grid, small grid or list (those the list offers), picked from one menu.
function LayoutMenu({ value, onChange, layouts = EVERY_LAYOUT }: Props) {
  const options = LAYOUT_OPTIONS.filter((option) => layouts.includes(option.value));

  return <ViewMenu label="Layout" options={options} value={value} onChange={onChange} />;
}

export default LayoutMenu;
