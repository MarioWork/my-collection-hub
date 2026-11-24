// The columns of every readable export, and the CSV and JSON files. The service decides which lines; this file decides how
// they read. The .xlsx files are export.spreadsheet.ts, built from the same columns.
import { SECTION_ENTRY_PLURALS, SECTION_NAMES, SECTIONS, type Section } from '../../lib/sections.ts';
import type { ListRow } from './export.lines.ts';
import type { EntryExport, EntryExportItem, EntryExportLine, ExportListKind, ImageExport } from './export.schema.ts';
import { fieldsOfSections, SECTION_FIELDS, type CellValue, type SectionField } from './export.sectionFields.ts';

const CSV_SEPARATOR = ',';
const CSV_LINE_BREAK = '\r\n';
const TAG_SEPARATOR = '; ';
const IMAGE_URL_SEPARATOR = ' ';
const NEEDS_QUOTING = /[",\r\n]/;
// A cell a spreadsheet would run as a formula (=, +, -, @, or a leading tab or return). Plain numbers like -12.50
// stay numbers.
const FORMULA_START = /^[=+\-@\t\r]/;
const PLAIN_NUMBER = /^-?\d+(\.\d+)?$/;
// The usual guard (OWASP's CSV injection advice): a leading apostrophe makes it text, which Excel and Sheets hide.
const FORMULA_ESCAPE = "'";
export const PRICE_DECIMALS = 2;
// Thousands separator and cents; the currency is its own column (items can be in different ones).
export const PRICE_FORMAT = '#,##0.00';

// One column of the entries exports: its CSV header, its spreadsheet title and width, and how to read it off a line.
export type ExportColumn = SheetColumn & {
  csvHeader: string;
  valueOf: (line: EntryExportLine) => CellValue;
  // Text that may be long wraps inside its spreadsheet column instead of spilling over the next ones.
  isWrapped?: boolean;
};

export const IMAGES_COLUMN_HEADER = 'image_urls';

const SECTION_COLUMN: ExportColumn = {
  csvHeader: 'section',
  title: 'Section',
  width: 10,
  valueOf: (line) => SECTION_NAMES[line.entry.section],
};

const LEADING_COLUMNS: ExportColumn[] = [
  {
    csvHeader: 'collection',
    title: 'Collection',
    width: 18,
    isWrapped: true,
    valueOf: (line) => line.item?.collection ?? null,
  },
  { csvHeader: 'entry_id', title: 'Entry id', width: 9, valueOf: (line) => line.entry.id },
  { csvHeader: 'name', title: 'Name', width: 28, isWrapped: true, valueOf: (line) => line.entry.name },
  { csvHeader: 'category', title: 'Category', width: 18, isWrapped: true, valueOf: (line) => line.entry.category },
];

const TRAILING_COLUMNS: ExportColumn[] = [
  { csvHeader: 'quantity', title: 'Quantity', width: 9, valueOf: (line) => line.item?.quantity ?? null },
  { csvHeader: 'condition', title: 'Condition', width: 14, valueOf: (line) => line.item?.condition ?? null },
  {
    csvHeader: 'purchase_price',
    title: 'Price',
    width: 10,
    valueOf: (line) => line.item?.purchasePrice ?? null,
    format: PRICE_FORMAT,
  },
  {
    csvHeader: 'purchase_currency',
    title: 'Currency',
    width: 9,
    valueOf: (line) => line.item?.purchaseCurrency ?? null,
  },
  { csvHeader: 'purchased_at', title: 'Bought on', width: 12, valueOf: (line) => line.item?.purchasedAt ?? null },
  {
    csvHeader: 'tags',
    title: 'Tags',
    width: 20,
    isWrapped: true,
    valueOf: (line) => line.item?.tags.join(TAG_SEPARATOR) ?? '',
  },
  { csvHeader: 'notes', title: 'Notes', width: 30, isWrapped: true, valueOf: (line) => line.item?.notes ?? null },
  {
    csvHeader: IMAGES_COLUMN_HEADER,
    title: 'Images',
    width: 40,
    valueOf: (line) => line.entry.imageUrls.join(IMAGE_URL_SEPARATOR),
  },
];

// A section's own field as a column; a line of another section leaves it empty.
function toFieldColumn({ key, csvHeader, title, width, isWrapped }: SectionField): ExportColumn {
  return { csvHeader, title, width, isWrapped, valueOf: (line) => line.entry.details[key] ?? null };
}

// The columns of one section's entries: the shared ones, with the section's own between the entry's and the item's.
export function entryColumns(section: Section): ExportColumn[] {
  return [...LEADING_COLUMNS, ...SECTION_FIELDS[section].map(toFieldColumn), ...TRAILING_COLUMNS];
}

// The items CSV holds every section: which one each line is, the shared columns, and every section's own.
export const ITEMS_CSV_COLUMNS: ExportColumn[] = [
  SECTION_COLUMN,
  ...LEADING_COLUMNS,
  ...fieldsOfSections(SECTIONS).map(toFieldColumn),
  ...TRAILING_COLUMNS,
];

// The list's own columns, per kind: what each row is, read off its summary.
export type ListColumn = SheetColumn & { key: string; csvHeader: string };

const NAME_COLUMN: ListColumn = { key: 'name', csvHeader: 'name', title: 'Name', width: 28 };
const ID_COLUMN: ListColumn = { key: 'id', csvHeader: 'id', title: 'Id', width: 7 };
const NOTES_COLUMN: ListColumn = { key: 'notes', csvHeader: 'notes', title: 'Notes', width: 30 };
const ITEM_COUNT_COLUMN: ListColumn = { key: 'itemCount', csvHeader: 'item_count', title: 'Items', width: 9 };

// A managed list's columns: how many of the section's entries use each value ("Statues").
function managedListColumns(section: Section): ListColumn[] {
  const entryCountColumn = {
    key: 'entryCount',
    csvHeader: 'entry_count',
    title: SECTION_ENTRY_PLURALS[section],
    width: 9,
  };

  return [ID_COLUMN, NAME_COLUMN, entryCountColumn];
}

const LIST_COLUMNS: Record<ExportListKind, (section: Section) => ListColumn[]> = {
  categories: managedListColumns,
  series: managedListColumns,
  makers: managedListColumns,
  scales: managedListColumns,
  platforms: managedListColumns,
  authors: managedListColumns,
  collections: () => [
    ID_COLUMN,
    NAME_COLUMN,
    { key: 'isDefault', csvHeader: 'is_default', title: 'Default', width: 9 },
    ITEM_COUNT_COLUMN,
    { key: 'totalQuantity', csvHeader: 'pieces', title: 'Pieces', width: 9 },
    { key: 'totalSpent', csvHeader: 'total_spent', title: 'Total spent', width: 12, format: PRICE_FORMAT },
    NOTES_COLUMN,
  ],
  tags: () => [ID_COLUMN, NAME_COLUMN, ITEM_COUNT_COLUMN, NOTES_COLUMN],
};

export function listColumns(kind: ExportListKind, section: Section): ListColumn[] {
  return LIST_COLUMNS[kind](section);
}

type ImageColumn = SheetColumn & { csvHeader: string; valueOf: (image: ImageExport) => CellValue };

export const IMAGE_COLUMNS: ImageColumn[] = [
  { csvHeader: 'entry_id', title: 'Entry id', width: 9, valueOf: (image) => image.entryId },
  {
    csvHeader: 'entry_section',
    title: 'Section',
    width: 10,
    valueOf: (image) => (image.entrySection ? SECTION_NAMES[image.entrySection] : null),
  },
  { csvHeader: 'entry_name', title: 'Entry', width: 28, valueOf: (image) => image.entryName },
  { csvHeader: 'entry_code', title: 'Code', width: 16, valueOf: (image) => image.entryCode },
  { csvHeader: 'file_name', title: 'File', width: 40, valueOf: (image) => image.fileName },
  { csvHeader: 'is_main', title: 'Main', width: 7, valueOf: (image) => image.isMain },
  { csvHeader: 'width', title: 'Width', width: 8, valueOf: (image) => image.width },
  { csvHeader: 'height', title: 'Height', width: 8, valueOf: (image) => image.height },
  { csvHeader: 'size_bytes', title: 'Size (bytes)', width: 12, valueOf: (image) => image.sizeBytes },
  { csvHeader: 'uploaded_at', title: 'Uploaded', width: 22, valueOf: (image) => image.uploadedAt },
  { csvHeader: 'url', title: 'Link (large)', width: 50, valueOf: (image) => image.url },
  { csvHeader: 'medium_url', title: 'Link (medium)', width: 50, valueOf: (image) => image.mediumUrl },
  { csvHeader: 'small_url', title: 'Link (small)', width: 50, valueOf: (image) => image.smallUrl },
];

// RFC 4180: quote a cell when it holds a separator, a quote or a line break; double the quotes inside. Text that
// would run as a formula when the file is opened is defused first.
function toCsvCell(value: CellValue, column: { format?: string }): string {
  if (value === null) return '';

  const isPrice = typeof value === 'number' && column.format === PRICE_FORMAT;
  const raw = isPrice ? value.toFixed(PRICE_DECIMALS) : String(value);
  const isFormula = typeof value === 'string' && FORMULA_START.test(raw) && !PLAIN_NUMBER.test(raw);
  const text = isFormula ? `${FORMULA_ESCAPE}${raw}` : raw;

  if (!NEEDS_QUOTING.test(text)) return text;

  return `"${text.replaceAll('"', '""')}"`;
}

export function toCsv(lines: EntryExportLine[], columns: ExportColumn[]): string {
  const header = columns.map((column) => column.csvHeader).join(CSV_SEPARATOR);
  const rows = lines.map((line) =>
    columns.map((column) => toCsvCell(column.valueOf(line), column)).join(CSV_SEPARATOR),
  );

  return [header, ...rows].join(CSV_LINE_BREAK) + CSV_LINE_BREAK;
}

// A spreadsheet column: its title and width, and a number format for money.
export type SheetColumn = { title: string; width: number; format?: string };

// --- Whole lists -------------------------------------------------------------------------------------------------

function listValue(row: ListRow, column: ListColumn): CellValue {
  return row.summary[column.key] ?? null;
}

export function toListCsv(columns: ListColumn[], rows: ListRow[]): string {
  const header = columns.map((column) => column.csvHeader).join(CSV_SEPARATOR);
  const lines = rows.map((row) =>
    columns.map((column) => toCsvCell(listValue(row, column), column)).join(CSV_SEPARATOR),
  );

  return [header, ...lines].join(CSV_LINE_BREAK) + CSV_LINE_BREAK;
}

// JSON keeps one object per entry with its items inside, instead of repeating the entry on every line; the
// section's own fields sit beside the shared ones.
export function toEntryTree(lines: EntryExportLine[]): EntryExport[] {
  const byEntry = new Map<number, EntryExport & { items: EntryExportItem[] }>();

  for (const line of lines) {
    const { details, imageUrls, ...shared } = line.entry;
    const entry = byEntry.get(shared.id) ?? { ...shared, ...details, imageUrls, items: [] };

    if (line.item) entry.items.push(line.item);
    byEntry.set(shared.id, entry);
  }

  return [...byEntry.values()];
}

// --- Images ------------------------------------------------------------------------------------------------------

export function toImagesCsv(images: ImageExport[]): string {
  const header = IMAGE_COLUMNS.map((column) => column.csvHeader).join(CSV_SEPARATOR);
  const rows = images.map((image) =>
    IMAGE_COLUMNS.map((column) => toCsvCell(column.valueOf(image), column)).join(CSV_SEPARATOR),
  );

  return [header, ...rows].join(CSV_LINE_BREAK) + CSV_LINE_BREAK;
}
