// Small helpers every mock handler shares: the env, ids and a clock.
import { SectionUtil } from '@app-types/utility';
import type { MockManagedValueRow, MockNamedRow, MockRowWithId, MockSectionRow } from './mockStore.type';

// The query param a list request names its section with.
export const SECTION_QUERY_PARAM = 'section';
const SECTIONS: readonly string[] = Object.values(SectionUtil);

// Vite's env in the browser and in Vitest. Playwright loads this file in plain Node, where import.meta.env does
// not exist, so it reads as empty there (the defaults: no extra funkos, signed in).
const viteEnv: ImportMetaEnv | undefined = import.meta.env;
export const mockEnv: Partial<ImportMetaEnv> = viteEnv ?? {};

const FIRST_DATE = Date.UTC(2026, 0, 5, 9, 30);
const DAY_MS = 24 * 60 * 60 * 1000;
// The mock clock starts after every seed date and moves one second per write, so new rows sort as newest and every
// run gives the same timestamps. resetMockStore() winds it back.
const CLOCK_START = Date.UTC(2026, 9, 1, 12, 0);
const CLOCK_STEP_MS = 1000;

let clock = CLOCK_START;

// The seed's dates: one day apart from 5 January 2026.
export function mockDate(index: number): string {
  return new Date(FIRST_DATE + index * DAY_MS).toISOString();
}

// The order the sections take turns in when the seed adds its entries.
const SEED_SECTION_ORDER: SectionUtil[] = [
  SectionUtil.FUNKO,
  SectionUtil.STATUES,
  SectionUtil.MEDIA,
  SectionUtil.LEGO,
  SectionUtil.BOOKS,
];

// The day a seeded entry counts as added: one entry a day, the sections taking turns, so recent adds mix the
// sections. Keep in step with seedEntryDate() in api/prisma/seed.ts.
export function seedEntryDate(section: SectionUtil, index: number): string {
  return mockDate(index * SEED_SECTION_ORDER.length + SEED_SECTION_ORDER.indexOf(section));
}

// The seeds' lookup of a row they made by its name (a category, maker, author...); null when it names none.
export function idOfName(rows: MockNamedRow[], name: string | null | undefined): number | null {
  return rows.find((row) => row.name === name)?.id ?? null;
}

// A seed's managed-list rows (categories, makers, authors...) of one section, numbered from `firstId`.
export function sectionValueRows(section: SectionUtil, names: string[], firstId: number): MockManagedValueRow[] {
  return names.map((name, index) => ({
    id: firstId + index,
    section,
    name,
    createdAt: mockDate(index),
    updatedAt: mockDate(index),
  }));
}

export function nextId(rows: MockRowWithId[]): number {
  return rows.reduce((highest, row) => Math.max(highest, row.id), 0) + 1;
}

// "Now" for a write or an export: the next tick of the mock clock.
export function nowIso(): string {
  clock += CLOCK_STEP_MS;

  return new Date(clock).toISOString();
}

export function resetMockClock(): void {
  clock = CLOCK_START;
}

export function isSection(value: unknown): value is SectionUtil {
  return typeof value === 'string' && SECTIONS.includes(value);
}

// The section a list request names with `?section=`, or undefined when it names none or one the API does not know.
export function namedSection(request: Request): SectionUtil | undefined {
  const section = new URL(request.url).searchParams.get(SECTION_QUERY_PARAM);

  return isSection(section) ? section : undefined;
}

// The section a create body names, or Funko when it names none, as the API answers.
export function sectionOrFunko(value: unknown): SectionUtil {
  return isSection(value) ? value : SectionUtil.FUNKO;
}

// The section a list request asks for with `?section=`, or Funko.
export function requestedSection(request: Request): SectionUtil {
  return sectionOrFunko(new URL(request.url).searchParams.get(SECTION_QUERY_PARAM));
}

export function inSection<Row extends MockSectionRow>(rows: Row[], section: SectionUtil): Row[] {
  return rows.filter((row) => row.section === section);
}
