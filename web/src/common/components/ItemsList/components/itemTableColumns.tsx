import { Link } from 'react-router';
import { SectionUtil } from '@app-types/utility';
import EntryImage from '@components/EntryImage';
import { cn } from '@utils/classNameUtils';
import { LINK_FOCUS_CLASS } from '@utils/focusUtils';
import { entriesInCategoryPath, entryDetailPath } from '@utils/entryLinkUtils';
import { getEntryDetailsFacts } from '@utils/entryDetailsUtils';
import { itemColumnHelper } from './itemTableColumnHelper';
import { conditionColumn, dateColumn, priceColumn, quantityColumn, tagsColumn } from './itemTableDetailColumns';
import ItemRowMenu from './ItemRowMenu';

const THUMB_SIZES = '40px';

const imageColumn = itemColumnHelper.display({
  id: 'image',
  header: () => <span className="sr-only">Image</span>,
  cell: ({ row }) => (
    <EntryImage
      image={row.original.entry.primaryImage}
      alt=""
      sizes={THUMB_SIZES}
      className="aspect-3/4 w-9 rounded-md"
    />
  ),
});

const nameColumn = itemColumnHelper.accessor((item) => item.entry.name, {
  id: 'name',
  header: 'Name',
  cell: ({ row, getValue }) => (
    <Link
      viewTransition
      to={entryDetailPath(row.original.entry)}
      className={cn('font-medium underline-offset-4 hover:underline', LINK_FOCUS_CLASS)}
    >
      {getValue()}
    </Link>
  ),
});

const DETAILS_SEPARATOR = ' · ';

// Funko only: another section's items have no number.
const numberColumn = itemColumnHelper.accessor(
  (item) => (item.details.section === SectionUtil.FUNKO ? item.details.number : ''),
  {
    id: 'number',
    header: 'Number',
    cell: ({ getValue }) => <span className="tabular-nums">#{getValue()}</span>,
  },
);

// Every other section: its own facts of the entry ("Sideshow · 1:4"), as its list's cards show them.
const detailsColumn = itemColumnHelper.accessor((item) => getEntryDetailsFacts(item.details).join(DETAILS_SEPARATOR), {
  id: 'details',
  header: 'Details',
});

const categoryColumn = itemColumnHelper.accessor((item) => item.entry.category?.name ?? '', {
  id: 'category',
  header: 'Category',
  cell: ({ row, getValue }) => {
    const { section, category } = row.original.entry;

    if (!category) return null;

    return (
      <Link
        viewTransition
        to={entriesInCategoryPath(section, category.id)}
        className={cn('underline-offset-4 hover:underline', LINK_FOCUS_CLASS)}
      >
        {getValue()}
      </Link>
    );
  },
});

const actionsColumn = itemColumnHelper.display({
  id: 'actions',
  header: () => <span className="sr-only">Actions</span>,
  cell: ({ row }) => <ItemRowMenu item={row.original} />,
});

// Funko's number, or another section's details, after the name.
export function buildItemTableColumns(section: SectionUtil) {
  const sectionColumn = section === SectionUtil.FUNKO ? numberColumn : detailsColumn;

  return itemColumnHelper.columns([
    imageColumn,
    nameColumn,
    sectionColumn,
    categoryColumn,
    quantityColumn,
    conditionColumn,
    priceColumn,
    dateColumn,
    tagsColumn,
    actionsColumn,
  ]);
}
