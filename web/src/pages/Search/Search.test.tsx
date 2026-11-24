import { renderRoutes, screen, within } from '@test-utils';
import { SectionUtil } from '@app-types/utility';
import { BASE_ROUTES_PATHS, SEARCH_PAGE_PARAMS } from '@application/routes/routesUtils';
import { entriesMatchingPath } from '@utils/entryLinkUtils';
import { saveShownSections } from '@test-utils/sectionPreferences';

// A letter in some entry of every seeded section.
const COMMON_LETTER = 'e';
// Each section's group is named after its entries.
const SECTION_GROUP_NAMES = ['Funkos', 'Statues', 'Titles', 'Sets', 'Books'];

const routes = [{ path: BASE_ROUTES_PATHS.SEARCH, lazy: () => import('./Search.route') }];

// The Search page opened with a query, as the Home page's search box opens it.
function renderSearch(query: string) {
  const params = new URLSearchParams({ [SEARCH_PAGE_PARAMS.QUERY]: query });

  return renderRoutes(routes, { initialEntries: [`${BASE_ROUTES_PATHS.SEARCH}?${params.toString()}`] });
}

beforeEach(() => {
  window.localStorage.clear();
});

it('finds statues by their maker, with a way into the Statues list searched for the same words', async () => {
  renderSearch('sideshow');

  const statues = await screen.findByRole('region', { name: 'Statues' });

  expect(within(statues).getAllByRole('listitem').length).toBeGreaterThan(0);
  expect(within(statues).getAllByText(/Sideshow/).length).toBeGreaterThan(0);
  expect(within(statues).getByRole('link', { name: /All statues matching “sideshow”/ })).toHaveAttribute(
    'href',
    entriesMatchingPath(SectionUtil.STATUES, 'sideshow'),
  );
});

it('leaves out the groups of sections with no hit, Funko included', async () => {
  renderSearch('pratchett');

  const books = await screen.findByRole('region', { name: 'Books' });

  expect(within(books).getByRole('link', { name: /All books matching “pratchett”/ })).toHaveAttribute(
    'href',
    entriesMatchingPath(SectionUtil.BOOKS, 'pratchett'),
  );
  expect(screen.queryByRole('region', { name: 'Funkos' })).not.toBeInTheDocument();
  expect(screen.queryByRole('region', { name: 'Statues' })).not.toBeInTheDocument();
});

it('finds a Lego set by its set number', async () => {
  renderSearch('75192');

  const sets = await screen.findByRole('region', { name: 'Sets' });

  expect(within(sets).getByRole('link', { name: /All sets matching “75192”/ })).toBeVisible();
  expect(screen.queryByRole('region', { name: 'Funkos' })).not.toBeInTheDocument();
});

it('says which section a category hit belongs to', async () => {
  renderSearch('pop! marvel');

  const categories = await screen.findByRole('region', { name: 'Categories' });

  expect(within(categories).getByRole('link', { name: 'Pop! Marvel, Funko' })).toBeVisible();
});

it('groups the hits by the sections shown in Settings, in their order', async () => {
  saveShownSections([SectionUtil.BOOKS, SectionUtil.FUNKO, SectionUtil.MEDIA, SectionUtil.LEGO], [SectionUtil.STATUES]);

  renderSearch(COMMON_LETTER);

  await screen.findByRole('region', { name: 'Books' });

  const sectionGroups = screen.getAllByRole('region', { name: (name) => SECTION_GROUP_NAMES.includes(name) });
  const expectedGroups = ['Books', 'Funkos', 'Titles', 'Sets'].map((name) => screen.getByRole('region', { name }));

  expect(sectionGroups).toEqual(expectedGroups);
});
