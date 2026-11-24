// The .xlsx exports: typed cells, a coloured frozen header with filter arrows, striped rows, chase funkos in gold,
// long text wrapped instead of spilling, one short "Open" link per image, a list's entries folded under each row,
// and an entry's images on a sheet of their own.
import writeExcelFile, { type Cell, type Row } from 'write-excel-file/node';
import { SECTION_ENTRY_NOUNS, SECTION_ENTRY_PLURALS, type Section } from '../../lib/sections.ts';
import {
  IMAGE_COLUMNS,
  IMAGES_COLUMN_HEADER,
  PRICE_DECIMALS,
  type ExportColumn,
  type ListColumn,
  type SheetColumn,
} from './export.formats.ts';
import type { ListRow } from './export.lines.ts';
import type { EntryExportLine, ExportListKind, ImageExport } from './export.schema.ts';
import type { CellValue } from './export.sectionFields.ts';
import { organizeSheets, type SheetOrganization } from './export.sheetFeatures.ts';

// A sheet as the Node build of the library takes it.
type Sheet = Parameters<typeof writeExcelFile>[0][number];

const IMAGES_SHEET_NAME = 'Images';
const HEADER_ROWS = 1;
const FIRST_DATA_ROW = HEADER_ROWS + 1;
const CHASE_COLUMN_HEADER = 'is_chase';
// One column per image ("Image 1" is the main one), each a short link; a cell holds one link only. As many
// columns as the entry with the most images needs.
const IMAGE_LINK_COLUMN_WIDTH = 9;
const IMAGE_LINK_TEXT = 'Open';
// Row height for wrapped text: Excel does not grow a row by itself when a file is opened, so it is estimated here.
const LINE_HEIGHT_POINTS = 15;
const CHARACTERS_PER_WIDTH_UNIT = 1.1;
const MAX_LINES_PER_ROW = 6;

// The app's teal for the header, a pale teal for group titles, the app's stone for stripes, amber for chase.
const HEADER_STYLE = { fontWeight: 'bold', textColor: '#FFFFFF', backgroundColor: '#0F766E' } as const;
const GROUP_TITLE_STYLE = { fontWeight: 'bold', textColor: '#134E4A', backgroundColor: '#CCFBF1' } as const;
const STRIPE_STYLE = { backgroundColor: '#F5F5F4' } as const;
// A link looks like one: the app's teal, underlined.
const LINK_STYLE = { textColor: '#0F766E', textDecoration: { underline: true } } as const;
const CHASE_STYLE = { backgroundColor: '#FEF3C7', textColor: '#92400E' } as const;
// Every other data row; row numbers are the sheet's own (the header is row 1).
// Formulas are written without the leading "=": the .xlsx format stores them that way (Excel asks to repair a
// file whose formulas start with one; write-excel-file passes the text through as given).
const STRIPE_FORMULA = 'MOD(ROW(),2)=0';

// Column letters for formulas: A is char code 65, and the letters repeat every 26 columns.
const ALPHABET_LENGTH = 26;
const CHAR_CODE_A = 65;

const LIST_SHEET_NAMES: Record<ExportListKind, string> = {
  categories: 'Categories',
  series: 'Series',
  makers: 'Makers',
  scales: 'Scales',
  platforms: 'Platforms',
  authors: 'Authors',
  collections: 'Collections',
  tags: 'Tags',
};

const NAME_SPAN = 3;

type RowSummary = (summary: ListRow['summary'], section: Section) => string;

// A managed list's row says how many of the section's entries use it ("3 statues").
const entryCountSummary: RowSummary = (summary, section) =>
  countLabel(
    summary.entryCount,
    SECTION_ENTRY_NOUNS[section].toLowerCase(),
    SECTION_ENTRY_PLURALS[section].toLowerCase(),
  );

// What a row's title line says beside its name, read off its summary.
const ROW_SUMMARIES: Record<ExportListKind, RowSummary> = {
  categories: entryCountSummary,
  series: entryCountSummary,
  makers: entryCountSummary,
  scales: entryCountSummary,
  platforms: entryCountSummary,
  authors: entryCountSummary,
  tags: (summary) => countLabel(summary.itemCount, 'item', 'items'),
  collections: (summary) => {
    const totalSpent = typeof summary.totalSpent === 'number' ? summary.totalSpent : 0;
    const spent = totalSpent.toFixed(PRICE_DECIMALS);

    return [
      countLabel(summary.itemCount, 'item', 'items'),
      countLabel(summary.totalQuantity, 'piece', 'pieces'),
      `${spent} spent`,
    ].join(' · ');
  },
};

const ENTRY_IMAGES_SHEET_NAME = 'Images';
const JPEG_CONTENT_TYPE = 'image/jpeg';
// Each image is shown this wide, its height kept in proportion, in a row exactly that tall (Excel, Numbers and
// LibreOffice disagree on the default row height, so counting default rows would make images overlap).
const IMAGE_DISPLAY_WIDTH = 320;
const POINTS_PER_PIXEL = 0.75;
const IMAGE_ROW_PADDING_PX = 12;
const LABEL_COLUMN_WIDTH = 10;
const IMAGE_COLUMN_WIDTH = 50;
const IMAGE_COLUMN = 2;
const SCREEN_DPI = 96;

const IMAGE_LINK_HEADERS = new Set(['url', 'medium_url', 'small_url']);

// The image columns as the spreadsheet sizes them (a link column only holds "Open").
const SHEET_IMAGE_COLUMNS: SheetColumn[] = IMAGE_COLUMNS.map((column) =>
  IMAGE_LINK_HEADERS.has(column.csvHeader) ? { ...column, width: IMAGE_LINK_COLUMN_WIDTH } : column,
);

// A sheet ready for writeExcelFile, and what the filter / group feature does to it.
type BuiltSheet = { sheet: Sheet; organization: SheetOrganization };

type TableOptions = {
  name: string;
  columns: SheetColumn[];
  rows: Row[];
  // Stripes read badly between group title rows, so a grouped sheet goes without.
  isStriped: boolean;
  // 1-based column of a yes/no "chase" cell: its rows turn gold.
  chaseColumn?: number;
  groups?: SheetOrganization['groups'];
};

// Typed cells: numbers stay numbers (sums work), yes/no stay booleans, text is always text (never a formula).
function toCell(value: CellValue, format: string | undefined): Cell {
  if (value === null) return null;

  return format ? { value, format } : value;
}

// HYPERLINK("url", "text"): our own addresses (APP_ORIGIN + a stored file name), with any quote doubled.
function toLinkCell(url: string, text: string): Cell {
  const quoted = (value: string) => `"${value.replaceAll('"', '""')}"`;

  return { type: 'Formula', value: `HYPERLINK(${quoted(url)},${quoted(text)})`, alignVertical: 'top', ...LINK_STYLE };
}

// How many lines a wrapped cell needs at its column's width, at most MAX_LINES_PER_ROW.
function linesNeeded(value: CellValue, width: number): number {
  if (typeof value !== 'string' || value.length === 0) return 1;

  return Math.min(MAX_LINES_PER_ROW, Math.ceil(value.length / (width * CHARACTERS_PER_WIDTH_UNIT)));
}

// The columns that hold text: every column but the image links, which become one column per image.
function textColumnsOf(columns: ExportColumn[]): ExportColumn[] {
  return columns.filter((column) => column.csvHeader !== IMAGES_COLUMN_HEADER);
}

// The text columns, then one "Image n" column per image of the entry with the most: the spreadsheet's columns for
// these lines.
function sheetEntryColumns(textColumns: ExportColumn[], lines: EntryExportLine[]): SheetColumn[] {
  const imageColumnCount = Math.max(0, ...lines.map((line) => line.entry.imageUrls.length));
  const imageColumns = Array.from({ length: imageColumnCount }, (_, index) => ({
    title: `Image ${index + 1}`,
    width: IMAGE_LINK_COLUMN_WIDTH,
  }));

  return [...textColumns, ...imageColumns];
}

// An entry line as sheet cells: everything at the top of its row, long text wrapped (the row grown to fit), then an
// "Open" link per image, up to `imageColumnCount` (blank where this entry has fewer).
function toEntryRow(line: EntryExportLine, textColumns: ExportColumn[], imageColumnCount: number): Row {
  const wrappedColumns = textColumns.filter((column) => column.isWrapped);
  const lineCount = Math.max(1, ...wrappedColumns.map((column) => linesNeeded(column.valueOf(line), column.width)));
  const height = lineCount > 1 ? lineCount * LINE_HEIGHT_POINTS : undefined;
  const textCells: Row = textColumns.map((column, index) => {
    const value = column.valueOf(line);

    if (value === null) return null;

    const rowHeight = index === 0 ? { height } : {};

    return { value, format: column.format, wrap: column.isWrapped, alignVertical: 'top', ...rowHeight };
  });
  const imageCells: Row = Array.from({ length: imageColumnCount }, (_, index) => {
    const url = line.entry.imageUrls[index];

    return url ? toLinkCell(url, IMAGE_LINK_TEXT) : null;
  });

  return [...textCells, ...imageCells];
}

// The 1-based column of the yes/no "chase" cell, when these columns have one (Funko's).
function chaseColumnOf(textColumns: ExportColumn[]): number | undefined {
  const index = textColumns.findIndex((column) => column.csvHeader === CHASE_COLUMN_HEADER);

  return index === -1 ? undefined : index + 1;
}

// A table sheet: coloured frozen header with filter arrows, sized columns, optional stripes and chase highlight.
function toTableSheet({ name, columns, rows, isStriped, chaseColumn, groups }: TableOptions): BuiltSheet {
  const header: Row = columns.map((column) => ({ value: column.title, ...HEADER_STYLE }));
  const lastRow = rows.length + HEADER_ROWS;
  const dataRange = {
    from: { row: FIRST_DATA_ROW, column: 1 },
    to: { row: Math.max(lastRow, FIRST_DATA_ROW), column: columns.length },
  };
  const chaseRule = chaseColumn
    ? [
        {
          cellRange: dataRange,
          condition: { formula: `$${columnLetter(chaseColumn)}${FIRST_DATA_ROW}=TRUE` },
          style: CHASE_STYLE,
        },
      ]
    : [];
  const stripeRule = isStriped
    ? [{ cellRange: dataRange, condition: { formula: STRIPE_FORMULA }, style: STRIPE_STYLE }]
    : [];

  return {
    sheet: {
      sheet: name,
      data: [header, ...rows],
      columns: columns.map((column) => ({ width: column.width })),
      stickyRowsCount: HEADER_ROWS,
      // First match wins: a chase row stays gold on a striped line.
      conditionalFormatting: [...chaseRule, ...stripeRule],
    },
    // No filter on a folded sheet: LibreOffice reads rows that are both hidden and inside a filter range as
    // filtered out, and a filtered row cannot be unfolded with "+".
    organization: {
      sheetName: name,
      filter: groups ? undefined : { rowCount: lastRow, columnCount: columns.length },
      groups,
    },
  };
}

// A, B, ... Z, AA: the letter of a 1-based column, for formulas.
function columnLetter(column: number): string {
  let letters = '';
  let remaining = column;

  while (remaining > 0) {
    const index = (remaining - 1) % ALPHABET_LENGTH;
    letters = String.fromCharCode(CHAR_CODE_A + index) + letters;
    remaining = Math.floor((remaining - 1) / ALPHABET_LENGTH);
  }

  return letters;
}

function toEntriesSheet(name: string, columns: ExportColumn[], lines: EntryExportLine[]): BuiltSheet {
  const textColumns = textColumnsOf(columns);
  const sheetColumns = sheetEntryColumns(textColumns, lines);
  const imageColumnCount = sheetColumns.length - textColumns.length;

  return toTableSheet({
    name,
    columns: sheetColumns,
    rows: lines.map((line) => toEntryRow(line, textColumns, imageColumnCount)),
    isStriped: true,
    chaseColumn: chaseColumnOf(textColumns),
  });
}

// One row of a list with its entries: the row's title line, then its lines.
export type RowGroup = { row: ListRow; lines: EntryExportLine[] };

function countLabel(count: unknown, singular: string, plural: string): string {
  const total = typeof count === 'number' ? count : 0;

  return `${total} ${total === 1 ? singular : plural}`;
}

// The row's title line: its name (bold) across the first columns, its totals across the rest.
function toGroupTitleRow(kind: ExportListKind, section: Section, row: ListRow, columnCount: number): Row {
  const restSpan = columnCount - NAME_SPAN;
  const summary = ROW_SUMMARIES[kind](row.summary, section);

  return [
    { value: row.name, columnSpan: NAME_SPAN, ...GROUP_TITLE_STYLE },
    null,
    null,
    { value: summary, columnSpan: restSpan, ...GROUP_TITLE_STYLE, fontWeight: undefined },
    ...Array.from({ length: restSpan - 1 }, () => null),
  ];
}

type FoldedListOptions = { kind: ExportListKind; section: Section; columns: ExportColumn[]; groups: RowGroup[] };

// The whole list on one sheet: a title line per row, each folded shut over its entries; the "+" beside a row opens
// them. A row with no entries is still listed, with nothing to open.
function toFoldedListSheet({ kind, section, columns, groups }: FoldedListOptions): BuiltSheet {
  const rows: Row[] = [];
  const memberRows = new Set<number>();
  const titleRows = new Set<number>();
  const textColumns = textColumnsOf(columns);
  const allLines = groups.flatMap((group) => group.lines);
  const sheetColumns = sheetEntryColumns(textColumns, allLines);
  const imageColumnCount = sheetColumns.length - textColumns.length;

  for (const group of groups) {
    rows.push(toGroupTitleRow(kind, section, group.row, sheetColumns.length));
    titleRows.add(rows.length + HEADER_ROWS);

    for (const line of group.lines) {
      rows.push(toEntryRow(line, textColumns, imageColumnCount));
      memberRows.add(rows.length + HEADER_ROWS);
    }
  }

  return toTableSheet({
    name: LIST_SHEET_NAMES[kind],
    columns: sheetColumns,
    rows,
    isStriped: false,
    chaseColumn: chaseColumnOf(textColumns),
    groups: { memberRows, titleRows, isCollapsed: true },
  });
}

async function writeWorkbook(builtSheets: BuiltSheet[], extraSheets: Sheet[] = []): Promise<Buffer> {
  const organizations = builtSheets.map((built) => built.organization);
  const sheets = [...builtSheets.map((built) => built.sheet), ...extraSheets];

  return writeExcelFile(sheets, { features: [organizeSheets(organizations)] }).toBuffer();
}

// --- An entry's images --------------------------------------------------------------------------------------------

// An image to place on the Images sheet, already JPEG (Excel cannot show WebP).
export type SheetImage = { content: Buffer; width: number; height: number };

// One image per row, its number beside it at the top.
function toEntryImagesSheet(sheetImages: SheetImage[]): Sheet {
  const heights = sheetImages.map((image) => Math.round((image.height / image.width) * IMAGE_DISPLAY_WIDTH));
  const data: Row[] = heights.map((height, index) => [
    {
      value: `Image ${index + 1}`,
      alignVertical: 'top',
      height: Math.ceil((height + IMAGE_ROW_PADDING_PX) * POINTS_PER_PIXEL),
    },
  ]);
  const images = sheetImages.map((image, index) => ({
    content: image.content,
    contentType: JPEG_CONTENT_TYPE,
    width: IMAGE_DISPLAY_WIDTH,
    height: heights[index] ?? IMAGE_DISPLAY_WIDTH,
    dpi: SCREEN_DPI,
    anchor: { row: index + 1, column: IMAGE_COLUMN },
  }));

  return {
    sheet: ENTRY_IMAGES_SHEET_NAME,
    data,
    columns: [{ width: LABEL_COLUMN_WIDTH }, { width: IMAGE_COLUMN_WIDTH }],
    images,
  };
}

// --- The downloads ------------------------------------------------------------------------------------------------

type EntriesSpreadsheet = {
  sheetName: string;
  columns: ExportColumn[];
  lines: EntryExportLine[];
  // A single entry's images: a second sheet shows them.
  sheetImages?: SheetImage[];
};

// The entries of a scope on one sheet; a single entry's images on a second.
export async function toSpreadsheet({
  sheetName,
  columns,
  lines,
  sheetImages = [],
}: EntriesSpreadsheet): Promise<Buffer> {
  const imageSheets = sheetImages.length > 0 ? [toEntryImagesSheet(sheetImages)] : [];

  return writeWorkbook([toEntriesSheet(sheetName, columns, lines)], imageSheets);
}

type ListSpreadsheet = {
  kind: ExportListKind;
  section: Section;
  listColumns: ListColumn[];
  rows: ListRow[];
  // With entries: their columns and each row's lines, folded under it.
  entries: { columns: ExportColumn[]; groups: RowGroup[] } | null;
};

// The list as a table; with `entries`, one sheet where each row folds open onto its entries.
export async function toListSpreadsheet({
  kind,
  section,
  listColumns,
  rows,
  entries,
}: ListSpreadsheet): Promise<Buffer> {
  if (entries) return writeWorkbook([toFoldedListSheet({ kind, section, ...entries })]);

  const cells = rows.map((row) => listColumns.map((column) => toCell(row.summary[column.key] ?? null, column.format)));
  const sheet = toTableSheet({ name: LIST_SHEET_NAMES[kind], columns: listColumns, rows: cells, isStriped: true });

  return writeWorkbook([sheet]);
}

// Every image, its three sizes as short "Open" links.
export async function toImagesSpreadsheet(images: ImageExport[]): Promise<Buffer> {
  const rows = images.map((image) =>
    IMAGE_COLUMNS.map((column) => {
      const value = column.valueOf(image);
      const isLink = IMAGE_LINK_HEADERS.has(column.csvHeader) && typeof value === 'string';

      return isLink ? toLinkCell(value, IMAGE_LINK_TEXT) : toCell(value, column.format);
    }),
  );
  const sheet = toTableSheet({ name: IMAGES_SHEET_NAME, columns: SHEET_IMAGE_COLUMNS, rows, isStriped: true });

  return writeWorkbook([sheet]);
}
