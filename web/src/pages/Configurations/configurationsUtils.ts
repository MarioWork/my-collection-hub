import type { ManagedValueApiModel } from '@app-types/models';
import { ExportListKindUtil, ExportScopeUtil, ManagedListUtil, SectionUtil } from '@app-types/utility';
import type { ManageRow } from '@components/ManageList';
import { PAGE_ICONS } from '@utils/navigationUtils';
import { entryCountLabel, SECTION_ENTRY_NOUNS } from '@utils/sectionUtils';
import type { ManagedListCopy } from './types';

// The row's meta line for a value nothing uses yet.
const NOT_USED_META = 'Not used yet';

// What the page says about each managed list, in words that fit any section. A new list (authors, platforms...) adds
// its copy here; a section that words a shared list its own way overrides it in SECTION_COPY_OVERRIDES.
const MANAGED_LIST_COPY: Record<ManagedListUtil, ManagedListCopy> = {
  [ManagedListUtil.CATEGORIES]: {
    icon: PAGE_ICONS.CATEGORIES,
    title: 'Categories',
    description: 'A grouping of entries. A category entries still use cannot be deleted.',
    noun: 'category',
    pluralNoun: 'categories',
    addDescription: 'A grouping of entries',
    emptyTitle: 'No categories yet',
    emptyDescription: 'Add the first category; new entries pick from this list.',
    deleteDescription: 'No entry uses this category. This cannot be undone.',
    exportKind: ExportListKindUtil.CATEGORIES,
    entryExportScope: ExportScopeUtil.CATEGORY,
  },
  [ManagedListUtil.SERIES]: {
    icon: PAGE_ICONS.SERIES,
    title: 'Series',
    description: 'The run an entry belongs to. A series entries still use cannot be deleted.',
    noun: 'series',
    pluralNoun: 'series',
    addDescription: 'The run an entry belongs to',
    emptyTitle: 'No series yet',
    emptyDescription: 'Add the first series; new entries pick from this list.',
    deleteDescription: 'No entry uses this series. This cannot be undone.',
    exportKind: ExportListKindUtil.SERIES,
    entryExportScope: ExportScopeUtil.SERIES,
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
    exportKind: ExportListKindUtil.MAKERS,
    entryExportScope: ExportScopeUtil.MAKER,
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
    exportKind: ExportListKindUtil.SCALES,
    entryExportScope: ExportScopeUtil.SCALE,
  },
  [ManagedListUtil.PLATFORMS]: {
    icon: PAGE_ICONS.PLATFORMS,
    title: 'Platforms',
    description: 'What a game runs on, like PlayStation 5. A platform games still use cannot be deleted.',
    noun: 'platform',
    pluralNoun: 'platforms',
    addDescription: 'A console or system: PlayStation 5, Switch, PC…',
    emptyTitle: 'No platforms yet',
    emptyDescription: 'Add the first platform; new games pick from this list.',
    deleteDescription: 'No game uses this platform. This cannot be undone.',
    exportKind: ExportListKindUtil.PLATFORMS,
    entryExportScope: ExportScopeUtil.PLATFORM,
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
    exportKind: ExportListKindUtil.AUTHORS,
    entryExportScope: ExportScopeUtil.AUTHOR,
  },
};

// A section's rewording of some of its lists.
type SectionCopyOverrides = Partial<Record<ManagedListUtil, Partial<ManagedListCopy>>>;

// A shared list worded for one section.
const SECTION_COPY_OVERRIDES: Partial<Record<SectionUtil, SectionCopyOverrides>> = {
  // Funko calls a category its line, as printed on the box.
  [SectionUtil.FUNKO]: {
    [ManagedListUtil.CATEGORIES]: {
      description: 'The line printed on the box, like Pop! Marvel. A line with funkos in it cannot be deleted.',
      addDescription: "Funko's own line, as printed on the box",
      emptyDescription: 'Add the first line; new funkos pick from this list.',
      deleteDescription: 'No funko uses this line. This cannot be undone.',
    },
    [ManagedListUtil.SERIES]: {
      description:
        'The show, film or game a funko comes from, like Daredevil: Born Again. A series with funkos in it cannot be deleted.',
      addDescription: 'The series a funko belongs to: Daredevil: Born Again, The Mandalorian…',
      emptyDescription: "Add one like Stranger Things, or create it right from a funko's form.",
      deleteDescription: 'No funko uses this series. This cannot be undone.',
    },
  },
  [SectionUtil.STATUES]: {
    [ManagedListUtil.CATEGORIES]: {
      description: 'A grouping of statues, like Marvel or DC. A category statues still use cannot be deleted.',
      addDescription: 'A grouping of statues: Marvel, DC, Star Wars…',
      emptyDescription: 'Add the first category; new statues pick from this list.',
      deleteDescription: 'No statue uses this category. This cannot be undone.',
    },
  },
  [SectionUtil.MEDIA]: {
    [ManagedListUtil.CATEGORIES]: {
      description: 'A grouping of titles, like Sci-fi or Adventure. A category titles still use cannot be deleted.',
      addDescription: 'A grouping of titles: Sci-fi, Adventure, Jazz…',
      emptyDescription: 'Add the first category; new titles pick from this list.',
      deleteDescription: 'No title uses this category. This cannot be undone.',
    },
  },
  // Games calls its categories genres.
  [SectionUtil.GAMES]: {
    [ManagedListUtil.CATEGORIES]: {
      title: 'Genres',
      description: 'The kind of game, like RPG or Platformer. A genre games still use cannot be deleted.',
      noun: 'genre',
      pluralNoun: 'genres',
      addDescription: 'A kind of game: RPG, Platformer, Racing…',
      emptyTitle: 'No genres yet',
      emptyDescription: 'Add the first genre; new games pick from this list.',
      deleteDescription: 'No game uses this genre. This cannot be undone.',
    },
  },
  [SectionUtil.BOOKS]: {
    [ManagedListUtil.CATEGORIES]: {
      description: 'A grouping of books, like Fantasy or Manga. A category books still use cannot be deleted.',
      addDescription: 'A grouping of books: Fantasy, Manga, Science fiction…',
      emptyDescription: 'Add the first category; new books pick from this list.',
      deleteDescription: 'No book uses this category. This cannot be undone.',
    },
    [ManagedListUtil.SERIES]: {
      description:
        'The run of books a volume belongs to, like Discworld or One Piece. A series books still use cannot be deleted.',
      addDescription: 'A run of books: Discworld, One Piece…',
      emptyDescription: 'Add the first series; new books pick from this list.',
      deleteDescription: 'No book uses this series. This cannot be undone.',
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
    },
  },
};

// What the page says about one list in one section.
export function managedListCopy(section: SectionUtil, kind: ManagedListUtil): ManagedListCopy {
  return { ...MANAGED_LIST_COPY[kind], ...SECTION_COPY_OVERRIDES[section]?.[kind] };
}

// One value as a row: a value still in use cannot be deleted, and has nothing to export until it is used.
export function toManagedRow(value: ManagedValueApiModel, copy: ManagedListCopy, section: SectionUtil): ManageRow {
  const isInUse = value.entryCount > 0;
  const entryNoun = SECTION_ENTRY_NOUNS[section];

  return {
    id: value.id,
    name: value.name,
    notes: null,
    meta: isInUse ? entryCountLabel(section, value.entryCount) : NOT_USED_META,
    isDeletable: !isInUse,
    entryExportScope: copy.entryExportScope,
    exportDisabledReason: isInUse ? undefined : `No ${entryNoun} is in ${value.name} yet.`,
    deleteDescription: copy.deleteDescription,
  };
}
