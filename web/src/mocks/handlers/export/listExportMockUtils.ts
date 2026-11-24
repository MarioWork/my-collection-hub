// The rules of the API's GET /export/<list>.{csv,json,xlsx} over the mock store: one section's list with its own
// columns, and the entries of every row when includeEntries is set.
import { ExportListKindUtil, ExportScopeUtil, type SectionUtil } from '@app-types/utility';
import { isTrueParam } from '@mocks/mockListUtils';
import { mockStore } from '@mocks/mockStore';
import { readSection } from '@mocks/mockSections';
import { inSection } from '@mocks/mockStoreUtils';
import { INCLUDE_ENTRIES_PARAM, SECTION_PARAM } from '@services/exportService/exportService';
import { SECTION_LABELS } from '@utils/sectionUtils';
import {
  CENTS_PER_UNIT,
  entriesOf,
  FILE_PREFIX,
  linesOfRow,
  type Cell,
  type ExportLine,
  type MockExportEntry,
  type MockSectionNamedRow,
} from './entriesExportMockUtils';

const WITH_ENTRIES_SUFFIX = '-with-entries';
const MANAGED_LIST_COLUMNS = ['id', 'name', 'entry_count'];

export type ListRow = { id: number; name: string; summary: Record<string, Cell> };

type ListReader = {
  scope: ExportScopeUtil;
  // The CSV header, in the order the summary's values are written.
  columns: string[];
  rows: (section: SectionUtil) => ListRow[];
};

function byName(first: ListRow, second: ListRow): number {
  return first.name.localeCompare(second.name);
}

// A managed list: each value of the section with the number of its entries that point at it.
function managedReader(
  scope: ExportScopeUtil,
  values: () => MockSectionNamedRow[],
  idOf: (entry: MockExportEntry) => number | null | undefined,
): ListReader {
  return {
    scope,
    columns: MANAGED_LIST_COLUMNS,
    rows: (section) => {
      const entries = entriesOf(section);

      return inSection(values(), section).map(({ id, name }) => {
        const entryCount = entries.filter((entry) => idOf(entry) === id).length;

        return { id, name, summary: { id, name, entryCount } };
      });
    },
  };
}

function listIdOf(scope: keyof MockExportEntry['listIds']) {
  return (entry: MockExportEntry) => entry.listIds[scope];
}

const LIST_READERS: Record<ExportListKindUtil, ListReader> = {
  [ExportListKindUtil.CATEGORIES]: managedReader(
    ExportScopeUtil.CATEGORY,
    () => mockStore.categories,
    (entry) => entry.categoryId,
  ),
  [ExportListKindUtil.SERIES]: managedReader(
    ExportScopeUtil.SERIES,
    () => mockStore.series,
    listIdOf(ExportScopeUtil.SERIES),
  ),
  [ExportListKindUtil.MAKERS]: managedReader(
    ExportScopeUtil.MAKER,
    () => mockStore.makers,
    listIdOf(ExportScopeUtil.MAKER),
  ),
  [ExportListKindUtil.SCALES]: managedReader(
    ExportScopeUtil.SCALE,
    () => mockStore.scales,
    listIdOf(ExportScopeUtil.SCALE),
  ),
  [ExportListKindUtil.PLATFORMS]: managedReader(
    ExportScopeUtil.PLATFORM,
    () => mockStore.platforms,
    listIdOf(ExportScopeUtil.PLATFORM),
  ),
  [ExportListKindUtil.AUTHORS]: managedReader(
    ExportScopeUtil.AUTHOR,
    () => mockStore.authors,
    listIdOf(ExportScopeUtil.AUTHOR),
  ),
  [ExportListKindUtil.COLLECTIONS]: {
    scope: ExportScopeUtil.COLLECTION,
    columns: ['id', 'name', 'is_default', 'item_count', 'pieces', 'total_spent', 'notes'],
    rows: (section) =>
      inSection(mockStore.collections, section).map(({ id, name, notes, isDefault }) => {
        const items = mockStore.items.filter((item) => item.collectionId === id);
        const totalQuantity = items.reduce((sum, item) => sum + item.quantity, 0);
        const spentCents = items.reduce((sum, item) => sum + (item.purchasePriceCents ?? 0) * item.quantity, 0);
        const summary = {
          id,
          name,
          isDefault,
          itemCount: items.length,
          totalQuantity,
          totalSpent: spentCents / CENTS_PER_UNIT,
          notes,
        };

        return { id, name, summary };
      }),
  },
  [ExportListKindUtil.TAGS]: {
    scope: ExportScopeUtil.TAG,
    columns: ['id', 'name', 'item_count', 'notes'],
    rows: (section) =>
      inSection(mockStore.tags, section).map(({ id, name, notes }) => {
        const itemCount = mockStore.items.filter((item) => item.tagIds.includes(id)).length;

        return { id, name, summary: { id, name, itemCount, notes } };
      }),
  },
};

export type ListExport = {
  section: SectionUtil;
  fileBase: string;
  columns: string[];
  rows: ListRow[];
  includeEntries: boolean;
  linesOf: (row: ListRow) => ExportLine[];
};

// One list of the request's section; or the API's 400 when the request names no section.
export function readListExport(kind: ExportListKindUtil, requestUrl: string): ListExport | Response {
  const reader = LIST_READERS[kind];
  const section = readSection(new URL(requestUrl).searchParams.get(SECTION_PARAM));

  if (section instanceof Response) return section;

  const includeEntries = isTrueParam(new URL(requestUrl).searchParams.get(INCLUDE_ENTRIES_PARAM));
  const sectionSlug = SECTION_LABELS[section].toLowerCase();

  return {
    section,
    fileBase: `${FILE_PREFIX}-${sectionSlug}-${kind}${includeEntries ? WITH_ENTRIES_SUFFIX : ''}`,
    columns: reader.columns,
    rows: reader.rows(section).sort(byName),
    includeEntries,
    linesOf: (row) => linesOfRow(section, reader.scope, row.id),
  };
}

// Every line of every row, each once: an item carrying two tags would otherwise show up under both.
export function uniqueLines(listExport: ListExport): ExportLine[] {
  const seen = new Set<string>();

  return listExport.rows.flatMap(listExport.linesOf).filter(({ entry, item }) => {
    const key = item ? `item-${item.id}` : `entry-${entry.id}`;
    const isNew = !seen.has(key);

    seen.add(key);

    return isNew;
  });
}
