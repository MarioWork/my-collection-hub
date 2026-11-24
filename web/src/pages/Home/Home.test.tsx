import { renderRoutes, screen, userEvent, within } from '@test-utils';
import { SectionUtil } from '@app-types/utility';
import { BASE_ROUTES_PATHS, FUNKO_SECTION_PATHS, sectionRoutesPaths } from '@application/routes/routesUtils';
import { entryRows } from '@mocks/mockEntries';
import { mockStore } from '@mocks/mockStore';
import type { MockEntryRow } from '@mocks/mockStore.type';
import { RECENT_ADDS_COUNT } from './homeUtils';

// How many of the section's seeded entries have a copy in one of its collections.
function countInCollections(section: SectionUtil): number {
  const collectedEntryIds = new Set(mockStore.items.map((item) => item.entryId));

  return entryRows().filter((entry) => entry.section === section && collectedEntryIds.has(entry.id)).length;
}

// The newest seeded entries across every section, which the recent adds show, newest first.
function newestEntries(): MockEntryRow[] {
  return entryRows()
    .toSorted((entry, other) => other.createdAt.localeCompare(entry.createdAt))
    .slice(0, RECENT_ADDS_COUNT);
}

// The link whose accessible name holds the entry's name.
function linkTo(name: string) {
  return screen.getByRole('link', { name: (linkName) => linkName.includes(name) });
}

const routes = [
  { path: BASE_ROUTES_PATHS.HOME, lazy: () => import('./Home.route') },
  { path: BASE_ROUTES_PATHS.SEARCH, lazy: () => import('@pages/Search/Search.route') },
];

const renderHome = () => renderRoutes(routes, { initialEntries: [BASE_ROUTES_PATHS.HOME] });

it('shows a card for each of the five sections, with its count and value, linking to the section’s home', async () => {
  renderHome();

  const sections = await screen.findByRole('region', { name: 'Sections' });
  const cards = within(sections).getAllByRole('article');

  expect(cards).toHaveLength(5);

  const funkoCard = within(sections).getByRole('article', { name: 'Funko' });

  expect(within(funkoCard).getByRole('link', { name: 'Funko' })).toHaveAttribute('href', FUNKO_SECTION_PATHS.HOME);
  expect(funkoCard).toHaveTextContent(`In your collections${countInCollections(SectionUtil.FUNKO)}`);
  expect(funkoCard).toHaveTextContent(/Value.*€/);

  const statuesCard = within(sections).getByRole('article', { name: 'Statues' });

  expect(within(statuesCard).getByRole('link', { name: 'Statues' })).toHaveAttribute(
    'href',
    sectionRoutesPaths(SectionUtil.STATUES).HOME,
  );
  expect(statuesCard).toHaveTextContent(`In your collections${countInCollections(SectionUtil.STATUES)}`);

  const mediaCard = within(sections).getByRole('article', { name: 'Media' });

  expect(within(mediaCard).getByRole('link', { name: 'Media' })).toHaveAttribute(
    'href',
    sectionRoutesPaths(SectionUtil.MEDIA).HOME,
  );
  expect(mediaCard).toHaveTextContent(`In your collections${countInCollections(SectionUtil.MEDIA)}`);

  const legoCard = within(sections).getByRole('article', { name: 'Lego' });

  expect(within(legoCard).getByRole('link', { name: 'Lego' })).toHaveAttribute(
    'href',
    sectionRoutesPaths(SectionUtil.LEGO).HOME,
  );
  expect(legoCard).toHaveTextContent(`In your collections${countInCollections(SectionUtil.LEGO)}`);

  const booksCard = within(sections).getByRole('article', { name: 'Books' });

  expect(within(booksCard).getByRole('link', { name: 'Books' })).toHaveAttribute(
    'href',
    sectionRoutesPaths(SectionUtil.BOOKS).HOME,
  );
  expect(booksCard).toHaveTextContent(`In your collections${countInCollections(SectionUtil.BOOKS)}`);
});

it('shows the newest adds across the live sections, each linking into its section, and has no Add button', async () => {
  renderHome();

  expect(await screen.findByRole('heading', { name: 'Recently added' })).toBeVisible();

  for (const entry of newestEntries()) {
    expect(linkTo(entry.name)).toHaveAttribute(
      'href',
      expect.stringContaining(sectionRoutesPaths(entry.section).catalogue.BASE),
    );
  }

  expect(screen.queryByRole('link', { name: /^Add/ })).not.toBeInTheDocument();
  expect(screen.queryByRole('button', { name: /^Add/ })).not.toBeInTheDocument();
});

it('searches every section from its search box, opening the Search page with the query', async () => {
  renderHome();

  const search = await screen.findByRole('search', { name: 'Search every section' });

  await userEvent.type(within(search).getByRole('textbox', { name: 'Search every section' }), 'Vecna{Enter}');

  expect(await screen.findByRole('heading', { level: 1, name: 'Search' })).toBeVisible();
  expect(screen.getByRole('textbox', { name: /Search entries/ })).toHaveValue('Vecna');
  const funkoResults = await screen.findByRole('region', { name: 'Funkos' });

  expect(await within(funkoResults).findByRole('link', { name: /^Vecna/ })).toBeVisible();
});
