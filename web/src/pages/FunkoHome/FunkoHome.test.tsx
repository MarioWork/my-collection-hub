import { http, HttpResponse } from 'msw/http';
import { renderRoutes, screen, userEvent, within } from '@test-utils';
import { SectionUtil } from '@app-types/utility';
import { funkoSectionRoutes } from '@application/routes/featureRoutes/funkoSectionRoutes';
import { ADD_ROUTES_PATHS, IMAGE_ROUTES_PATHS, SECTION_ROUTES_PATHS } from '@application/routes/routesUtils';
import { server, TEST_BASE_API_URL } from '@mocks/server';
import { funkosInOwnCollectionsPath } from '@utils/funkoLinkUtils';

// The mock seed has 30 funkos in the catalogue, 20 of them in a collection, with two images each.
const OWN_FUNKO_COUNT = 20;
const OWN_IMAGE_COUNT = 40;
const FUNKO_HOME_PATH = SECTION_ROUTES_PATHS.home(SectionUtil.FUNKO);

const renderFunkoHome = () => renderRoutes(funkoSectionRoutes, { initialEntries: [FUNKO_HOME_PATH] });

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
        funkoCount: 0,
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

  expect(within(overview).getByRole('link', { name: 'Funkos' })).toHaveAttribute('href', funkosInOwnCollectionsPath());
  expect(within(overview).getByRole('link', { name: 'Images' })).toHaveAttribute('href', IMAGE_ROUTES_PATHS.BASE);
  expect(screen.getByRole('link', { name: 'Add funko' })).toHaveAttribute('href', ADD_ROUTES_PATHS.BASE);
});

it('searches the Funko catalogue from its search box', async () => {
  renderFunkoHome();

  const search = await screen.findByRole('search', { name: 'Search the funkos' });

  await userEvent.type(within(search).getByRole('textbox', { name: 'Search the funkos' }), 'Vecna{Enter}');

  expect(await screen.findByRole('heading', { level: 1, name: 'Funkos' })).toBeVisible();
  expect(await screen.findByRole('link', { name: /Vecna/ })).toBeVisible();
  expect(screen.queryByRole('link', { name: /Groot/ })).not.toBeInTheDocument();
});
