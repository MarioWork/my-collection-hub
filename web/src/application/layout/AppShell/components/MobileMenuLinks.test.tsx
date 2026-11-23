import { renderRoutes, screen, within } from '@test-utils';
import { SectionUtil } from '@app-types/utility';
import { BASE_ROUTES_PATHS, IMAGE_ROUTES_PATHS, SECTION_ROUTES_PATHS } from '@application/routes/routesUtils';
import MobileMenuLinks from './MobileMenuLinks';

const renderPhoneMenu = () =>
  renderRoutes([{ path: BASE_ROUTES_PATHS.HOME, element: <MobileMenuLinks onNavigate={() => {}} /> }], {
    initialEntries: [BASE_ROUTES_PATHS.HOME],
  });

it('lists the Funko section’s pages under its name, then Images and Settings, in the phone menu', async () => {
  renderPhoneMenu();

  const funko = await screen.findByRole('region', { name: 'Funko' });

  expect(within(funko).getByRole('link', { name: 'Configurations' })).toHaveAttribute(
    'href',
    SECTION_ROUTES_PATHS.configurations(SectionUtil.FUNKO),
  );
  expect(within(funko).getByRole('link', { name: 'Tags' })).toBeVisible();
  expect(screen.getByRole('link', { name: 'Images' })).toHaveAttribute('href', IMAGE_ROUTES_PATHS.BASE);
  expect(screen.getByRole('link', { name: 'Settings' })).toHaveAttribute('href', BASE_ROUTES_PATHS.SETTINGS);
});
