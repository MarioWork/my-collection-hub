import type { ManagedValueApiModel } from '@app-types/models';
import { ExportFunkosScopeUtil, ExportListKindUtil, ManagedListUtil } from '@app-types/utility';
import type { ManageRow } from '@components/ManageList';
import { PAGE_ICONS } from '@utils/navigationUtils';
import type { ManagedListCopy } from './types';

// The row's meta line for a value nothing uses yet.
const NOT_USED_META = 'Not used yet';

// What the page says about each managed list. A new list (makers, scales...) adds its copy here.
export const MANAGED_LIST_COPY: Record<ManagedListUtil, ManagedListCopy> = {
  [ManagedListUtil.CATEGORIES]: {
    icon: PAGE_ICONS.CATEGORIES,
    title: 'Categories',
    description: 'The line printed on the box, like Pop! Marvel. A line with funkos in it cannot be deleted.',
    noun: 'category',
    pluralNoun: 'categories',
    addDescription: "Funko's own line, as printed on the box",
    emptyTitle: 'No categories yet',
    emptyDescription: 'Add the first line; new funkos pick from this list.',
    deleteDescription: 'No funko uses this line. This cannot be undone.',
    exportKind: ExportListKindUtil.CATEGORIES,
    exportScope: ExportFunkosScopeUtil.CATEGORY,
  },
  [ManagedListUtil.SERIES]: {
    icon: PAGE_ICONS.SERIES,
    title: 'Series',
    description:
      'The show, film or game a funko comes from, like Daredevil: Born Again. A series with funkos in it cannot be deleted.',
    noun: 'series',
    pluralNoun: 'series',
    addDescription: 'The series a funko belongs to: Daredevil: Born Again, The Mandalorian…',
    emptyTitle: 'No series yet',
    emptyDescription: "Add one like Stranger Things, or create it right from a funko's form.",
    deleteDescription: 'No funko uses this series. This cannot be undone.',
    exportKind: ExportListKindUtil.SERIES,
    exportScope: ExportFunkosScopeUtil.SERIES,
  },
};

// One value as a row: a value still in use cannot be deleted, and has nothing to export until it is used.
export function toManagedRow(value: ManagedValueApiModel, copy: ManagedListCopy): ManageRow {
  const isInUse = value.funkoCount > 0;

  return {
    id: value.id,
    name: value.name,
    notes: null,
    meta: isInUse ? `${value.funkoCount} funkos` : NOT_USED_META,
    isDeletable: !isInUse,
    exportScope: copy.exportScope,
    exportDisabledReason: isInUse ? undefined : `No funko is in ${value.name} yet.`,
    deleteDescription: copy.deleteDescription,
  };
}
