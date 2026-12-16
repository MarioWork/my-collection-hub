// What each section adds to the readable exports: its own fields (a funko's number, a statue's maker, a book's
// author...), each with its column and how it reads off an entry. The shared columns (collection, name, category,
// the item's) are export.formats.ts.
import type { Section } from '../../lib/sections.ts';
import type { ExportEntryRow } from './export.repository.ts';

export type CellValue = string | number | boolean | null;

// The names of a section's managed lists by id, for the fields that point at one.
export type ManagedListNames = {
  series: Map<number, string>;
  makers: Map<number, string>;
  scales: Map<number, string>;
  platforms: Map<number, string>;
  authors: Map<number, string>;
};

// One field of a section: its JSON key, its CSV header, its spreadsheet title and width, and its value.
export type SectionField = {
  key: string;
  csvHeader: string;
  title: string;
  width: number;
  // Text that may be long wraps inside its spreadsheet column instead of spilling over the next ones.
  isWrapped?: boolean;
  valueOf: (entry: ExportEntryRow, names: ManagedListNames) => CellValue;
};

function nameOf(names: Map<number, string>, id: number | null | undefined): string | null {
  return id === null || id === undefined ? null : (names.get(id) ?? null);
}

// The id of the managed value an entry points at, per filter: a series is a funko's or a book's.
export const ENTRY_LIST_IDS = {
  seriesId: (entry: ExportEntryRow) => entry.funkoDetails?.seriesId ?? entry.bookDetails?.seriesId ?? null,
  makerId: (entry: ExportEntryRow) => entry.statueDetails?.makerId ?? null,
  scaleId: (entry: ExportEntryRow) => entry.statueDetails?.scaleId ?? null,
  platformId: (entry: ExportEntryRow) => entry.gameDetails?.platformId ?? null,
  authorId: (entry: ExportEntryRow) => entry.bookDetails?.authorId ?? null,
} as const;

const SERIES_FIELD: SectionField = {
  key: 'series',
  csvHeader: 'series',
  title: 'Series',
  width: 20,
  isWrapped: true,
  valueOf: (entry, names) => nameOf(names.series, ENTRY_LIST_IDS.seriesId(entry)),
};

// Fields with the same key mean the same thing in every section that has them (a Media title's year and a Lego
// set's year), so the items CSV, which holds every section, gives them one column.
export const SECTION_FIELDS: Record<Section, SectionField[]> = {
  FUNKO: [
    {
      key: 'number',
      csvHeader: 'number',
      title: 'Number',
      width: 9,
      valueOf: (entry) => entry.funkoDetails?.number ?? null,
    },
    SERIES_FIELD,
    { key: 'type', csvHeader: 'type', title: 'Type', width: 12, valueOf: (entry) => entry.funkoDetails?.type ?? null },
    {
      key: 'isChase',
      csvHeader: 'is_chase',
      title: 'Chase',
      width: 8,
      valueOf: (entry) => entry.funkoDetails?.isChase ?? null,
    },
    {
      key: 'exclusive',
      csvHeader: 'exclusive',
      title: 'Exclusive',
      width: 14,
      isWrapped: true,
      valueOf: (entry) => entry.funkoDetails?.exclusive ?? null,
    },
    {
      key: 'barcode',
      csvHeader: 'barcode',
      title: 'Barcode',
      width: 15,
      valueOf: (entry) => entry.funkoDetails?.barcode ?? null,
    },
  ],
  STATUES: [
    {
      key: 'maker',
      csvHeader: 'maker',
      title: 'Maker',
      width: 18,
      isWrapped: true,
      valueOf: (entry, names) => nameOf(names.makers, ENTRY_LIST_IDS.makerId(entry)),
    },
    {
      key: 'scale',
      csvHeader: 'scale',
      title: 'Scale',
      width: 9,
      valueOf: (entry, names) => nameOf(names.scales, ENTRY_LIST_IDS.scaleId(entry)),
    },
  ],
  BOOKS: [
    {
      key: 'author',
      csvHeader: 'author',
      title: 'Author',
      width: 20,
      isWrapped: true,
      valueOf: (entry, names) => nameOf(names.authors, ENTRY_LIST_IDS.authorId(entry)),
    },
    SERIES_FIELD,
    {
      key: 'volumeNumber',
      csvHeader: 'volume_number',
      title: 'Volume',
      width: 8,
      valueOf: (entry) => entry.bookDetails?.volumeNumber ?? null,
    },
    { key: 'isbn', csvHeader: 'isbn', title: 'ISBN', width: 15, valueOf: (entry) => entry.bookDetails?.isbn ?? null },
    {
      key: 'format',
      csvHeader: 'format',
      title: 'Format',
      width: 12,
      valueOf: (entry) => entry.bookDetails?.format ?? null,
    },
  ],
  MEDIA: [
    { key: 'type', csvHeader: 'type', title: 'Type', width: 12, valueOf: (entry) => entry.mediaDetails?.type ?? null },
    {
      key: 'format',
      csvHeader: 'format',
      title: 'Format',
      width: 12,
      valueOf: (entry) => entry.mediaDetails?.format ?? null,
    },
    { key: 'year', csvHeader: 'year', title: 'Year', width: 7, valueOf: (entry) => entry.mediaDetails?.year ?? null },
  ],
  GAMES: [
    {
      key: 'platform',
      csvHeader: 'platform',
      title: 'Platform',
      width: 16,
      isWrapped: true,
      valueOf: (entry, names) => nameOf(names.platforms, ENTRY_LIST_IDS.platformId(entry)),
    },
    {
      key: 'format',
      csvHeader: 'format',
      title: 'Format',
      width: 12,
      valueOf: (entry) => entry.gameDetails?.format ?? null,
    },
    { key: 'year', csvHeader: 'year', title: 'Year', width: 7, valueOf: (entry) => entry.gameDetails?.year ?? null },
  ],
  LEGO: [
    {
      key: 'setNumber',
      csvHeader: 'set_number',
      title: 'Set number',
      width: 11,
      valueOf: (entry) => entry.legoDetails?.setNumber ?? null,
    },
    {
      key: 'pieceCount',
      csvHeader: 'piece_count',
      title: 'Pieces',
      width: 9,
      valueOf: (entry) => entry.legoDetails?.pieceCount ?? null,
    },
    { key: 'year', csvHeader: 'year', title: 'Year', width: 7, valueOf: (entry) => entry.legoDetails?.year ?? null },
  ],
};

// An entry's own fields, by key, in its section's order.
export function sectionDetailsOf(entry: ExportEntryRow, names: ManagedListNames): Record<string, CellValue> {
  return Object.fromEntries(SECTION_FIELDS[entry.section].map((field) => [field.key, field.valueOf(entry, names)]));
}

// The fields of several sections, each key once, in section order: the columns of a file that mixes them.
export function fieldsOfSections(sections: readonly Section[]): SectionField[] {
  const seen = new Set<string>();

  return sections
    .flatMap((section) => SECTION_FIELDS[section])
    .filter((field) => {
      const isNew = !seen.has(field.key);

      seen.add(field.key);

      return isNew;
    });
}
