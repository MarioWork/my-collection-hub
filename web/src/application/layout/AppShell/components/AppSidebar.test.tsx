import { renderRoutes, screen, within } from '@test-utils';
import {
  BASE_ROUTES_PATHS,
  FUNKO_ROUTES_PATHS,
  IMAGE_ROUTES_PATHS,
  FUNKO_SECTION_PATHS,
} from '@application/routes/routesUtils';
import { SidebarProvider } from '@components/ui/sidebar';
import AppSidebar from './AppSidebar';

const renderSidebar = (path: string) =>
  renderRoutes(
    [
      {
        path,
        element: (
          <SidebarProvider>
            <AppSidebar />
          </SidebarProvider>
        ),
      },
    ],
    { initialEntries: [path] },
  );

it('lists Home and Search, the Funko section with its pages, and Images', async () => {
  renderSidebar(BASE_ROUTES_PATHS.HOME);

  expect(await screen.findByRole('link', { name: 'Home' })).toHaveAttribute('href', BASE_ROUTES_PATHS.HOME);
  expect(screen.getByRole('link', { name: 'Search' })).toHaveAttribute('href', BASE_ROUTES_PATHS.SEARCH);

  const funko = screen.getByRole('group', { name: 'Funko' });

  expect(within(funko).getByRole('link', { name: 'Overview' })).toHaveAttribute('href', FUNKO_SECTION_PATHS.HOME);
  expect(within(funko).getByRole('link', { name: 'Funkos' })).toHaveAttribute('href', FUNKO_ROUTES_PATHS.BASE);
  expect(within(funko).getByRole('link', { name: 'All items' })).toHaveAttribute('href', FUNKO_SECTION_PATHS.ITEMS);
  expect(within(funko).getByRole('link', { name: 'Collections' })).toHaveAttribute(
    'href',
    FUNKO_SECTION_PATHS.collections.BASE,
  );
  expect(within(funko).getByRole('link', { name: 'Tags' })).toHaveAttribute('href', FUNKO_SECTION_PATHS.tags.BASE);
  expect(within(funko).getByRole('link', { name: 'Configurations' })).toHaveAttribute(
    'href',
    FUNKO_SECTION_PATHS.configurations.BASE,
  );
  expect(screen.getByRole('link', { name: 'Images' })).toHaveAttribute('href', IMAGE_ROUTES_PATHS.BASE);
});

it('shows no section that is not built yet', async () => {
  renderSidebar(BASE_ROUTES_PATHS.HOME);

  await screen.findByRole('group', { name: 'Funko' });

  expect(screen.getByRole('group', { name: 'Statues' })).toBeVisible();
  expect(screen.getByRole('group', { name: 'Media' })).toBeVisible();
  expect(screen.getByRole('group', { name: 'Lego' })).toBeVisible();

  for (const name of ['Books']) {
    expect(screen.queryByRole('group', { name })).not.toBeInTheDocument();
  }
});

it('marks only the page on screen inside the section, not its Overview', async () => {
  renderSidebar(FUNKO_SECTION_PATHS.collections.detail('1'));

  const funko = await screen.findByRole('group', { name: 'Funko' });

  expect(within(funko).getByRole('link', { name: 'Collections' })).toHaveAttribute('data-active');
  expect(within(funko).getByRole('link', { name: 'Overview' })).not.toHaveAttribute('data-active');
});
