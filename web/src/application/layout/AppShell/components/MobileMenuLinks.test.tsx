import { renderRoutes, screen } from '@test-utils';
import { BASE_ROUTES_PATHS, IMAGE_ROUTES_PATHS } from '@application/routes/routesUtils';
import MobileMenuLinks from './MobileMenuLinks';

const renderPhoneMenu = () =>
  renderRoutes([{ path: BASE_ROUTES_PATHS.HOME, element: <MobileMenuLinks onNavigate={() => {}} /> }], {
    initialEntries: [BASE_ROUTES_PATHS.HOME],
  });

it('lists the manage pages, Images and Settings in the phone menu', async () => {
  renderPhoneMenu();

  expect(await screen.findByRole('link', { name: 'Series' })).toBeVisible();
  expect(screen.getByRole('link', { name: 'Images' })).toHaveAttribute('href', IMAGE_ROUTES_PATHS.BASE);
  expect(screen.getByRole('link', { name: 'Settings' })).toHaveAttribute('href', BASE_ROUTES_PATHS.SETTINGS);
});
