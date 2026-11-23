import { renderRoutes, screen } from '@test-utils';
import {
  BASE_ROUTES_PATHS,
  CATEGORY_ROUTES_PATHS,
  IMAGE_ROUTES_PATHS,
  SERIES_ROUTES_PATHS,
  TAG_ROUTES_PATHS,
} from '@application/routes/routesUtils';
import { SidebarProvider } from '@components/ui/sidebar';
import AppSidebar from './AppSidebar';

const renderSidebar = () =>
  renderRoutes(
    [
      {
        path: BASE_ROUTES_PATHS.HOME,
        element: (
          <SidebarProvider>
            <AppSidebar />
          </SidebarProvider>
        ),
      },
    ],
    { initialEntries: [BASE_ROUTES_PATHS.HOME] },
  );

it('lists the manage pages, Images among them', async () => {
  renderSidebar();

  expect(await screen.findByRole('link', { name: 'Categories' })).toHaveAttribute('href', CATEGORY_ROUTES_PATHS.BASE);
  expect(screen.getByRole('link', { name: 'Series' })).toHaveAttribute('href', SERIES_ROUTES_PATHS.BASE);
  expect(screen.getByRole('link', { name: 'Tags' })).toHaveAttribute('href', TAG_ROUTES_PATHS.BASE);
  expect(screen.getByRole('link', { name: 'Images' })).toHaveAttribute('href', IMAGE_ROUTES_PATHS.BASE);
});
