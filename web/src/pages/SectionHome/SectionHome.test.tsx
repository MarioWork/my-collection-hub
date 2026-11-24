import { http, HttpResponse } from 'msw/http';
import { renderRoutes, screen, userEvent, within } from '@test-utils';
import { SectionUtil } from '@app-types/utility';
import { liveSectionRoutes } from '@application/routes/featureRoutes/sectionRoutes';
import {
  IMAGE_ROUTES_PATHS,
  FUNKO_ROUTES_PATHS,
  FUNKO_SECTION_PATHS,
  sectionRoutesPaths,
} from '@application/routes/routesUtils';
import { server, TEST_BASE_API_URL } from '@mocks/server';

// The mock seed has 30 funkos, each in a collection, with two images each.
const OWN_FUNKO_COUNT = 30;
const OWN_IMAGE_COUNT = 60;
// The mock seed's statues in a Statues collection.
const OWN_STATUE_COUNT = 38;
const STATUES_PATHS = sectionRoutesPaths(SectionUtil.STATUES);
const LEGO_PATHS = sectionRoutesPaths(SectionUtil.LEGO);

const renderSectionHome = (path: string) => renderRoutes(liveSectionRoutes, { initialEntries: [path] });
const renderFunkoHome = () => renderSectionHome(FUNKO_SECTION_PATHS.HOME);

it('shows the stats of the Funko collections, the recent funkos and every collection', async () => {
  renderFunkoHome();

  const overview = await screen.findByRole('region', { name: 'Overview' });

  expect(screen.getByRole('heading', { level: 1, name: 'Funko' })).toBeVisible();
  expect(overview).toHaveTextContent(`Funkos${OWN_FUNKO_COUNT}`);
  expect(overview).toHaveTextContent(`Images${OWN_IMAGE_COUNT}`);
  expect(screen.getByRole('heading', { name: 'Recently added' })).toBeVisible();
  expect(screen.getByRole('link', { name: 'Owned' })).toBeVisible();
  expect(screen.getByRole('link', { name: 'Wishlist' })).toBeVisible();
});

it('asks the API for the Funko section’s totals by name', async () => {
  let requestedSection: string | null = null;
  server.use(
    http.get(`${TEST_BASE_API_URL}/stats`, ({ request }) => {
      requestedSection = new URL(request.url).searchParams.get('section');

      return HttpResponse.json({
        entryCount: 0,
        categoryCount: 0,
        tagCount: 0,
        imageCount: 0,
        imageBytes: 0,
        collections: [],
        byCategory: [],
      });
    }),
  );
  renderFunkoHome();

  await screen.findByRole('region', { name: 'Overview' });

  expect(requestedSection).toBe(SectionUtil.FUNKO);
});

it('links the Funkos tile to the funkos in the collections, the Images tile to Images, and Add funko to Add', async () => {
  renderFunkoHome();

  const overview = await screen.findByRole('region', { name: 'Overview' });

  expect(within(overview).getByRole('link', { name: 'Funkos' })).toHaveAttribute('href', FUNKO_ROUTES_PATHS.BASE);
  expect(within(overview).getByRole('link', { name: 'Images' })).toHaveAttribute('href', IMAGE_ROUTES_PATHS.BASE);
  expect(screen.getByRole('link', { name: 'Add funko' })).toHaveAttribute('href', FUNKO_SECTION_PATHS.ADD);
});

it('searches the funkos from its search box', async () => {
  renderFunkoHome();

  const search = await screen.findByRole('search', { name: 'Search the funkos' });

  await userEvent.type(within(search).getByRole('textbox', { name: 'Search the funkos' }), 'Vecna{Enter}');

  expect(await screen.findByRole('heading', { level: 1, name: 'Funkos' })).toBeVisible();
  expect(await screen.findByRole('link', { name: /Vecna/ })).toBeVisible();
  expect(screen.queryByRole('link', { name: /Groot/ })).not.toBeInTheDocument();
});

it('gives the Statues section the same home: its own totals, recent statues, collections, categories and Add', async () => {
  renderSectionHome(STATUES_PATHS.HOME);

  const overview = await screen.findByRole('region', { name: 'Overview' });

  expect(screen.getByRole('heading', { level: 1, name: 'Statues' })).toBeVisible();
  expect(overview).toHaveTextContent(`Statues${OWN_STATUE_COUNT}`);
  expect(within(overview).getByRole('link', { name: 'Statues' })).toHaveAttribute('href', STATUES_PATHS.entries.BASE);
  expect(screen.getByRole('link', { name: 'Add statue' })).toHaveAttribute('href', STATUES_PATHS.ADD);
  expect(screen.getByRole('link', { name: 'All statues' })).toHaveAttribute('href', STATUES_PATHS.entries.BASE);
  expect(screen.getByRole('list', { name: 'Recently added' })).toBeVisible();
  expect(screen.getByRole('link', { name: 'Owned' })).toHaveAttribute(
    'href',
    expect.stringContaining(STATUES_PATHS.collections.BASE),
  );

  const categories = screen.getByRole('region', { name: 'By category' });
  const [firstCategory] = within(categories).getAllByRole('link');

  expect(firstCategory).toHaveAttribute('href', expect.stringContaining(`${STATUES_PATHS.entries.BASE}?categoryId=`));
});

it('asks the API for the Statues section’s totals by name', async () => {
  let requestedSection: string | null = null;
  server.use(
    http.get(`${TEST_BASE_API_URL}/stats`, ({ request }) => {
      requestedSection = new URL(request.url).searchParams.get('section');

      return HttpResponse.json({
        entryCount: 0,
        categoryCount: 0,
        tagCount: 0,
        imageCount: 0,
        imageBytes: 0,
        collections: [],
        byCategory: [],
      });
    }),
  );
  renderSectionHome(STATUES_PATHS.HOME);

  await screen.findByRole('region', { name: 'Overview' });

  expect(requestedSection).toBe(SectionUtil.STATUES);
});

it('searches the statues from the Statues home', async () => {
  renderSectionHome(STATUES_PATHS.HOME);

  const search = await screen.findByRole('search', { name: 'Search the statues' });

  await userEvent.type(within(search).getByRole('textbox', { name: 'Search the statues' }), 'Groot{Enter}');

  expect(await screen.findByRole('link', { name: /Groot/ })).toHaveAttribute(
    'href',
    expect.stringContaining(STATUES_PATHS.entries.BASE),
  );
  expect(screen.queryByRole('link', { name: /Ahsoka/ })).not.toBeInTheDocument();
});

it('names the Lego section’s parts after its sets and themes', async () => {
  renderSectionHome(LEGO_PATHS.HOME);

  const overview = await screen.findByRole('region', { name: 'Overview' });

  expect(screen.getByRole('heading', { level: 1, name: 'Lego' })).toBeVisible();
  expect(overview).toHaveTextContent(/Sets\d+/);
  expect(overview).toHaveTextContent(/\d+ themes/);
  expect(screen.getByRole('link', { name: 'Add set' })).toHaveAttribute('href', LEGO_PATHS.ADD);
  expect(screen.getByRole('heading', { name: 'By theme' })).toBeVisible();
});
