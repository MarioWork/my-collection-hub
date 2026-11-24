// What the section pages' tests share: rendering a section's route, its catalogue's URL and the names its grid
// shows, and the mock store's rows they aim at, found by name (a missing one fails the test, never skips it).
import { renderRoutes, screen, userEvent, within } from '@test-utils';
import { ApiUrlParamsUtil, type SectionUtil, type SortingDirectionUtil } from '@app-types/utility';
import { liveSectionRoutes } from '@application/routes/featureRoutes/sectionRoutes';
import { sectionRoutesPaths } from '@application/routes/routesUtils';
import { entryRows } from '@mocks/mockEntries';
import { SECTION_ENTRY_LABELS } from '@utils/sectionUtils';
import { rowNamed } from './mockRows';

export { rowNamed };

type NamedRow = { name: string };

// A catalogue's query string, by param name (`q`, a filter, the sort).
type CatalogueParams = Record<string, string>;

// Any page of the live sections, with its real loader and action.
export function renderSectionPage(path: string) {
  return renderRoutes(liveSectionRoutes, { initialEntries: [path] });
}

export function catalogueUrl(section: SectionUtil, params: CatalogueParams = {}): string {
  const query = new URLSearchParams(params).toString();
  const base = sectionRoutesPaths(section).catalogue.BASE;

  return query ? `${base}?${query}` : base;
}

// A catalogue's sort params: one of its `*ApiSortingFields`, in a direction.
export function sortParams(field: string, direction: SortingDirectionUtil): CatalogueParams {
  return { [ApiUrlParamsUtil.sorting_fields]: field, [ApiUrlParamsUtil.sortingDirection]: direction };
}

// The text of each card in the section's catalogue grid, in order: the entry's name and the facts under it.
export async function shownCardTexts(section: SectionUtil): Promise<string[]> {
  const grid = await screen.findByRole('list', { name: SECTION_ENTRY_LABELS[section] });

  return within(grid)
    .getAllByRole('link')
    .map((link) => link.textContent ?? '');
}

// The catalogue's last page, as its `page` param: the seed holds more than one page of every section.
export function lastPageParams(rowCount: number, pageSize: string): CatalogueParams {
  return { [ApiUrlParamsUtil.page]: String(Math.ceil(rowCount / Number(pageSize))) };
}

// The cards of the section's catalogue grid, in order.
async function shownCards(section: SectionUtil): Promise<HTMLElement[]> {
  const grid = await screen.findByRole('list', { name: SECTION_ENTRY_LABELS[section] });

  return within(grid).getAllByRole('link');
}

// Whether the card is the entry with exactly that name (not one whose name only starts with it).
function isCardOf(card: HTMLElement, name: string): boolean {
  return within(card).queryByText(name) !== null;
}

// The grid shows exactly these entries, one card each, in any order.
export async function expectCardsOf(section: SectionUtil, names: string[]): Promise<void> {
  const cards = await shownCards(section);

  expect(cards).toHaveLength(names.length);

  for (const name of names) {
    expect(
      cards.filter((card) => isCardOf(card, name)),
      `one card for "${name}"`,
    ).toHaveLength(1);
  }
}

// The grid shows exactly these entries, in this order.
export async function expectCardsInOrder(section: SectionUtil, names: string[]): Promise<void> {
  const cards = await shownCards(section);

  expect(cards).toHaveLength(names.length);

  for (const [index, name] of names.entries()) {
    const card = cards[index];

    expect(card && isCardOf(card, name), `card ${index + 1} is "${name}"`).toBe(true);
  }
}

// The grid's last cards show these entries, in any order: where a sort puts the entries with no value.
export async function expectLastCardsOf(section: SectionUtil, names: string[]): Promise<void> {
  const lastCards = (await shownCards(section)).slice(-names.length);

  for (const name of names) {
    expect(
      lastCards.filter((card) => isCardOf(card, name)),
      `one of the last cards is "${name}"`,
    ).toHaveLength(1);
  }
}

// The names of the rows a filter or search should find.
export function namesOf(rows: NamedRow[]): string[] {
  return rows.map((row) => row.name);
}

// Waits for the catalogue's grid, opens its filters panel and picks one option in a filter.
export async function filterCatalogueBy(section: SectionUtil, label: string, option: string): Promise<void> {
  await shownCardTexts(section);
  await userEvent.click(screen.getByRole('button', { name: 'Filters' }));
  await userEvent.selectOptions(screen.getByRole('combobox', { name: label }), option);
}

// The id of the section's entry with that name, as its page's URL takes it.
export function seedEntryId(section: SectionUtil, name: string): string {
  const entries = entryRows().filter((entry) => entry.section === section);

  return String(rowNamed(entries, name).id);
}

// The page of the section's entry with that name.
export function renderEntryDetail(section: SectionUtil, name: string) {
  return renderSectionPage(sectionRoutesPaths(section).catalogue.detail(seedEntryId(section, name)));
}
