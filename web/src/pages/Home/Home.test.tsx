import { renderRoutes, screen, userEvent, within } from '@test-utils';
import { SectionUtil } from '@app-types/utility';
import { BASE_ROUTES_PATHS, FUNKO_SECTION_PATHS, sectionRoutesPaths } from '@application/routes/routesUtils';

// The mock seed's Funko section: 20 funkos in a collection, and what was paid for those in Owned.
const FUNKO_COUNT_IN_COLLECTIONS = 20;
// The mock seed's Statues section: one statue in its Owned.
const STATUE_COUNT_IN_COLLECTIONS = 1;
// The mock seed's Media section: one title in its Owned.
const MEDIA_COUNT_IN_COLLECTIONS = 1;
// The mock seed's Lego section: one set in its Owned.
const LEGO_SET_COUNT_IN_COLLECTIONS = 1;
// The mock seed's Books section: one book in its Owned.
const BOOK_COUNT_IN_COLLECTIONS = 1;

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
  expect(funkoCard).toHaveTextContent(`In your collections${FUNKO_COUNT_IN_COLLECTIONS}`);
  expect(funkoCard).toHaveTextContent(/Value.*€/);

  const statuesCard = within(sections).getByRole('article', { name: 'Statues' });

  expect(within(statuesCard).getByRole('link', { name: 'Statues' })).toHaveAttribute(
    'href',
    sectionRoutesPaths(SectionUtil.STATUES).HOME,
  );
  expect(statuesCard).toHaveTextContent(`In your collections${STATUE_COUNT_IN_COLLECTIONS}`);

  const mediaCard = within(sections).getByRole('article', { name: 'Media' });

  expect(within(mediaCard).getByRole('link', { name: 'Media' })).toHaveAttribute(
    'href',
    sectionRoutesPaths(SectionUtil.MEDIA).HOME,
  );
  expect(mediaCard).toHaveTextContent(`In your collections${MEDIA_COUNT_IN_COLLECTIONS}`);

  const legoCard = within(sections).getByRole('article', { name: 'Lego' });

  expect(within(legoCard).getByRole('link', { name: 'Lego' })).toHaveAttribute(
    'href',
    sectionRoutesPaths(SectionUtil.LEGO).HOME,
  );
  expect(legoCard).toHaveTextContent(`In your collections${LEGO_SET_COUNT_IN_COLLECTIONS}`);

  const booksCard = within(sections).getByRole('article', { name: 'Books' });

  expect(within(booksCard).getByRole('link', { name: 'Books' })).toHaveAttribute(
    'href',
    sectionRoutesPaths(SectionUtil.BOOKS).HOME,
  );
  expect(booksCard).toHaveTextContent(`In your collections${BOOK_COUNT_IN_COLLECTIONS}`);
});

it('shows the recent adds of every live section and has no Add button', async () => {
  renderHome();

  expect(await screen.findByRole('heading', { name: 'Recently added' })).toBeVisible();
  expect(screen.getByRole('link', { name: /Groot/ })).toHaveAttribute(
    'href',
    expect.stringContaining(sectionRoutesPaths(SectionUtil.STATUES).catalogue.BASE),
  );
  expect(screen.getByRole('link', { name: /Abbey Road/ })).toHaveAttribute(
    'href',
    expect.stringContaining(sectionRoutesPaths(SectionUtil.MEDIA).catalogue.BASE),
  );
  expect(screen.getByRole('link', { name: /Bonsai Tree/ })).toHaveAttribute(
    'href',
    expect.stringContaining(sectionRoutesPaths(SectionUtil.LEGO).catalogue.BASE),
  );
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
