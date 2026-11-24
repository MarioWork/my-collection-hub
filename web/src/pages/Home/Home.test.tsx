import { renderRoutes, screen, userEvent, within } from '@test-utils';
import { SectionUtil } from '@app-types/utility';
import { BASE_ROUTES_PATHS, FUNKO_SECTION_PATHS, sectionRoutesPaths } from '@application/routes/routesUtils';
import { saveShownSections } from '@test-utils/sectionPreferences';
// An entry of a section, by name.
type SectionEntryName = { section: SectionUtil; name: string };

// How many seeded entries each section has: every one has a copy in one of its collections.
const COUNT_IN_COLLECTIONS: Record<SectionUtil, number> = {
  [SectionUtil.FUNKO]: 30,
  [SectionUtil.STATUES]: 38,
  [SectionUtil.MEDIA]: 26,
  [SectionUtil.GAMES]: 26,
  [SectionUtil.LEGO]: 38,
  [SectionUtil.BOOKS]: 37,
};

// The newest seeded entry of each section besides Funko: the seed's dates count back from every section's last entry,
// taking turns, so all five are recent adds whatever each section's length.
const NEWEST_SEEDED_ENTRIES: SectionEntryName[] = [
  { section: SectionUtil.STATUES, name: 'Smaug' },
  { section: SectionUtil.MEDIA, name: 'Random Access Memories' },
  { section: SectionUtil.GAMES, name: 'Stardew Valley' },
  { section: SectionUtil.LEGO, name: 'Castle MOC' },
  { section: SectionUtil.BOOKS, name: 'A Brief History of Time' },
];

// The link whose accessible name holds the entry's name.
function linkTo(name: string) {
  return screen.getByRole('link', { name: (linkName) => linkName.includes(name) });
}

const routes = [
  { path: BASE_ROUTES_PATHS.HOME, lazy: () => import('./Home.route') },
  { path: BASE_ROUTES_PATHS.SEARCH, lazy: () => import('@pages/Search/Search.route') },
];

const renderHome = () => renderRoutes(routes, { initialEntries: [BASE_ROUTES_PATHS.HOME] });

beforeEach(() => {
  window.localStorage.clear();
});

it('shows a card for each of the six sections, with its count and no value, linking to the section’s home', async () => {
  renderHome();

  const sections = await screen.findByRole('region', { name: 'Sections' });
  const cards = within(sections).getAllByRole('article');

  expect(cards).toHaveLength(6);

  const funkoCard = within(sections).getByRole('article', { name: 'Funko' });

  expect(within(funkoCard).getByRole('link', { name: 'Funko' })).toHaveAttribute('href', FUNKO_SECTION_PATHS.HOME);
  expect(funkoCard).toHaveTextContent(`In your collections${COUNT_IN_COLLECTIONS[SectionUtil.FUNKO]}`);
  expect(funkoCard).not.toHaveTextContent(/Value|€/);

  const statuesCard = within(sections).getByRole('article', { name: 'Statues' });

  expect(within(statuesCard).getByRole('link', { name: 'Statues' })).toHaveAttribute(
    'href',
    sectionRoutesPaths(SectionUtil.STATUES).HOME,
  );
  expect(statuesCard).toHaveTextContent(`In your collections${COUNT_IN_COLLECTIONS[SectionUtil.STATUES]}`);

  const mediaCard = within(sections).getByRole('article', { name: 'Media' });

  expect(within(mediaCard).getByRole('link', { name: 'Media' })).toHaveAttribute(
    'href',
    sectionRoutesPaths(SectionUtil.MEDIA).HOME,
  );
  expect(mediaCard).toHaveTextContent(`In your collections${COUNT_IN_COLLECTIONS[SectionUtil.MEDIA]}`);

  const gamesCard = within(sections).getByRole('article', { name: 'Games' });

  expect(within(gamesCard).getByRole('link', { name: 'Games' })).toHaveAttribute(
    'href',
    sectionRoutesPaths(SectionUtil.GAMES).HOME,
  );
  expect(gamesCard).toHaveTextContent(`In your collections${COUNT_IN_COLLECTIONS[SectionUtil.GAMES]}`);

  const legoCard = within(sections).getByRole('article', { name: 'Lego' });

  expect(within(legoCard).getByRole('link', { name: 'Lego' })).toHaveAttribute(
    'href',
    sectionRoutesPaths(SectionUtil.LEGO).HOME,
  );
  expect(legoCard).toHaveTextContent(`In your collections${COUNT_IN_COLLECTIONS[SectionUtil.LEGO]}`);

  const booksCard = within(sections).getByRole('article', { name: 'Books' });

  expect(within(booksCard).getByRole('link', { name: 'Books' })).toHaveAttribute(
    'href',
    sectionRoutesPaths(SectionUtil.BOOKS).HOME,
  );
  expect(booksCard).toHaveTextContent(`In your collections${COUNT_IN_COLLECTIONS[SectionUtil.BOOKS]}`);
});

it('mixes the sections in the recent adds, each newest entry linking into its own section, with no Add button', async () => {
  renderHome();

  expect(await screen.findByRole('heading', { name: 'Recently added' })).toBeVisible();

  for (const { section, name } of NEWEST_SEEDED_ENTRIES) {
    expect(linkTo(name)).toHaveAttribute('href', expect.stringContaining(sectionRoutesPaths(section).entries.BASE));
  }

  expect(screen.queryByRole('link', { name: /^Add/ })).not.toBeInTheDocument();
  expect(screen.queryByRole('button', { name: /^Add/ })).not.toBeInTheDocument();
});

it('opens the recent adds with entries that have an image, one from each section', async () => {
  renderHome();

  const recentAdds = await screen.findByRole('list', { name: 'Recently added' });
  const firstCards = within(recentAdds).getAllByRole('listitem').slice(0, Object.values(SectionUtil).length);

  for (const card of firstCards) {
    expect(within(card).queryByRole('img', { name: /\(no image yet\)$/ })).not.toBeInTheDocument();
  }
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

it('keeps to the sections shown in Settings, in their order, for the cards and the recent adds', async () => {
  saveShownSections(
    [SectionUtil.BOOKS, SectionUtil.FUNKO, SectionUtil.STATUES, SectionUtil.MEDIA],
    [SectionUtil.GAMES, SectionUtil.LEGO],
  );

  renderHome();

  const sections = await screen.findByRole('region', { name: 'Sections' });
  const cardNames = within(sections)
    .getAllByRole('article')
    .map((card) => within(card).getByRole('heading').textContent);

  expect(cardNames).toEqual(['Books', 'Funko', 'Statues', 'Media']);

  const recentAdds = screen.getByRole('list', { name: 'Recently added' });

  expect(within(recentAdds).getByRole('link', { name: (name) => name.includes('Smaug') })).toBeVisible();
  expect(
    within(recentAdds).queryByRole('link', { name: (name) => name.includes('Castle MOC') }),
  ).not.toBeInTheDocument();
});
