import type { ManagedValueApiModel } from '@app-types/models';
import {
  ExportFunkosScopeUtil,
  ExportListKindUtil,
  ManagedListUtil,
  SectionUtil,
  type LiveSectionUtil,
} from '@app-types/utility';
import type { ManageRow } from '@components/ManageList';
import { PAGE_ICONS } from '@utils/navigationUtils';
import { SECTION_ENTRY_LABELS, SECTION_ENTRY_NOUNS } from '@utils/sectionUtils';
import type { ManagedListCopy } from './types';

// The row's meta line for a value nothing uses yet.
const NOT_USED_META = 'Not used yet';

// What the page says about each managed list, as Funko knows it. A new list (authors, platforms...) adds its copy
// here; a section that words a shared list differently overrides it in SECTION_COPY_OVERRIDES.
const MANAGED_LIST_COPY: Record<ManagedListUtil, ManagedListCopy> = {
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
  [ManagedListUtil.MAKERS]: {
    icon: PAGE_ICONS.MAKERS,
    title: 'Makers',
    description: 'Who made the statue, like Sideshow. A maker statues still use cannot be deleted.',
    noun: 'maker',
    pluralNoun: 'makers',
    addDescription: 'The studio behind a statue: Sideshow, Prime 1 Studio, Iron Studios…',
    emptyTitle: 'No makers yet',
    emptyDescription: 'Add the first maker; new statues pick from this list.',
    deleteDescription: 'No statue uses this maker. This cannot be undone.',
  },
  [ManagedListUtil.SCALES]: {
    icon: PAGE_ICONS.SCALES,
    title: 'Scales',
    description: 'How big the statue is next to the real thing, like 1:4. A scale statues still use cannot be deleted.',
    noun: 'scale',
    pluralNoun: 'scales',
    addDescription: 'A statue size: 1:4, 1:6, 1:10…',
    emptyTitle: 'No scales yet',
    emptyDescription: 'Add the first scale; new statues pick from this list.',
    deleteDescription: 'No statue uses this scale. This cannot be undone.',
  },
  [ManagedListUtil.PLATFORMS]: {
    icon: PAGE_ICONS.PLATFORMS,
    title: 'Platforms',
    description: 'What a game runs on, like PlayStation 5. A platform titles still use cannot be deleted.',
    noun: 'platform',
    pluralNoun: 'platforms',
    addDescription: 'A console or system: PlayStation 5, Switch, PC…',
    emptyTitle: 'No platforms yet',
    emptyDescription: 'Add the first platform; new games pick from this list.',
    deleteDescription: 'No title uses this platform. This cannot be undone.',
  },
  [ManagedListUtil.AUTHORS]: {
    icon: PAGE_ICONS.AUTHORS,
    title: 'Authors',
    description: 'Who wrote the book, like Terry Pratchett. An author books still use cannot be deleted.',
    noun: 'author',
    pluralNoun: 'authors',
    addDescription: 'A writer or artist: Terry Pratchett, Eiichiro Oda, Frank Herbert…',
    emptyTitle: 'No authors yet',
    emptyDescription: 'Add the first author; new books pick from this list.',
    deleteDescription: 'No book uses this author. This cannot be undone.',
  },
};

// A section's rewording of some of its lists.
type SectionCopyOverrides = Partial<Record<ManagedListUtil, Partial<ManagedListCopy>>>;

// A shared list worded for one section. Outside Funko the export menus are left out: they export funkos.
const SECTION_COPY_OVERRIDES: Partial<Record<LiveSectionUtil, SectionCopyOverrides>> = {
  [SectionUtil.STATUES]: {
    [ManagedListUtil.CATEGORIES]: {
      description: 'A grouping of statues, like Marvel or DC. A category statues still use cannot be deleted.',
      addDescription: 'A grouping of statues: Marvel, DC, Star Wars…',
      emptyDescription: 'Add the first category; new statues pick from this list.',
      deleteDescription: 'No statue uses this category. This cannot be undone.',
      exportKind: undefined,
      exportScope: undefined,
    },
  },
  [SectionUtil.MEDIA]: {
    [ManagedListUtil.CATEGORIES]: {
      description: 'A grouping of titles, like Sci-fi or Adventure. A category titles still use cannot be deleted.',
      addDescription: 'A grouping of titles: Sci-fi, Adventure, Jazz…',
      emptyDescription: 'Add the first category; new titles pick from this list.',
      deleteDescription: 'No title uses this category. This cannot be undone.',
      exportKind: undefined,
      exportScope: undefined,
    },
  },
  [SectionUtil.BOOKS]: {
    [ManagedListUtil.CATEGORIES]: {
      description: 'A grouping of books, like Fantasy or Manga. A category books still use cannot be deleted.',
      addDescription: 'A grouping of books: Fantasy, Manga, Science fiction…',
      emptyDescription: 'Add the first category; new books pick from this list.',
      deleteDescription: 'No book uses this category. This cannot be undone.',
      exportKind: undefined,
      exportScope: undefined,
    },
    [ManagedListUtil.SERIES]: {
      description:
        'The run of books a volume belongs to, like Discworld or One Piece. A series books still use cannot be deleted.',
      addDescription: 'A run of books: Discworld, One Piece…',
      emptyDescription: 'Add the first series; new books pick from this list.',
      deleteDescription: 'No book uses this series. This cannot be undone.',
      exportKind: undefined,
      exportScope: undefined,
    },
  },
  // Lego calls its categories themes, LEGO's own product lines.
  [SectionUtil.LEGO]: {
    [ManagedListUtil.CATEGORIES]: {
      title: 'Themes',
      description: "LEGO's product line, like Star Wars or Icons. A theme sets still use cannot be deleted.",
      noun: 'theme',
      pluralNoun: 'themes',
      addDescription: 'A LEGO theme: Star Wars, Icons, Botanicals…',
      emptyTitle: 'No themes yet',
      emptyDescription: 'Add the first theme; new sets pick from this list.',
      deleteDescription: 'No set uses this theme. This cannot be undone.',
      exportKind: undefined,
      exportScope: undefined,
    },
  },
};

// What the page says about one list in one section.
export function managedListCopy(section: LiveSectionUtil, kind: ManagedListUtil): ManagedListCopy {
  return { ...MANAGED_LIST_COPY[kind], ...SECTION_COPY_OVERRIDES[section]?.[kind] };
}

// One value as a row: a value still in use cannot be deleted, and has nothing to export until it is used.
export function toManagedRow(value: ManagedValueApiModel, copy: ManagedListCopy, section: LiveSectionUtil): ManageRow {
  const isInUse = value.entryCount > 0;
  const entryWord = SECTION_ENTRY_LABELS[section].toLowerCase();
  const entryNoun = SECTION_ENTRY_NOUNS[section];

  return {
    id: value.id,
    name: value.name,
    notes: null,
    meta: isInUse ? `${value.entryCount} ${entryWord}` : NOT_USED_META,
    isDeletable: !isInUse,
    exportScope: copy.exportScope,
    exportDisabledReason: isInUse ? undefined : `No ${entryNoun} is in ${value.name} yet.`,
    deleteDescription: copy.deleteDescription,
  };
}
