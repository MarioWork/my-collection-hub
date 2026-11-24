import { renderRoutes, screen, userEvent, within } from '@test-utils';
import { BASE_ROUTES_PATHS, IMAGE_ROUTES_PATHS, FUNKO_SECTION_PATHS } from '@application/routes/routesUtils';
import { SidebarSectionsStartUtil } from '@app-types/utility';
import { SIDEBAR_SECTIONS_START_STORAGE_KEY } from '@hooks/useSidebarSectionsStart';
import MobileMenuLinks from './MobileMenuLinks';
import SidebarSectionsProvider from './SidebarSectionsProvider';

const renderPhoneMenu = (path: string) =>
  renderRoutes(
    [
      {
        path,
        element: (
          <SidebarSectionsProvider>
            <MobileMenuLinks onNavigate={() => {}} />
          </SidebarSectionsProvider>
        ),
      },
    ],
    { initialEntries: [path] },
  );

beforeEach(() => {
  window.localStorage.clear();
});

it('lists the Funko section’s pages under its item, then Images and Settings, in the phone menu', async () => {
  renderPhoneMenu(FUNKO_SECTION_PATHS.HOME);

  const funko = await screen.findByRole('list', { name: 'Funko pages' });

  expect(within(funko).getByRole('link', { name: 'Configurations' })).toHaveAttribute(
    'href',
    FUNKO_SECTION_PATHS.configurations.BASE,
  );
  expect(within(funko).getByRole('link', { name: 'Tags' })).toBeVisible();
  expect(screen.getByRole('link', { name: 'Images' })).toHaveAttribute('href', IMAGE_ROUTES_PATHS.BASE);
  expect(screen.getByRole('link', { name: 'Settings' })).toHaveAttribute('href', BASE_ROUTES_PATHS.SETTINGS);
});

it('starts the sections collapsed outside every section, and opens one from its item', async () => {
  renderPhoneMenu(BASE_ROUTES_PATHS.HOME);

  const legoToggle = await screen.findByRole('button', { name: 'Lego' });

  expect(legoToggle).toHaveAttribute('aria-expanded', 'false');
  expect(screen.queryByRole('list', { name: 'Lego pages' })).not.toBeInTheDocument();

  await userEvent.click(legoToggle);

  expect(legoToggle).toHaveAttribute('aria-expanded', 'true');
  expect(
    within(screen.getByRole('list', { name: 'Lego pages' })).getByRole('link', { name: 'Overview' }),
  ).toBeVisible();
});

it('starts every section open when Settings says so', async () => {
  window.localStorage.setItem(SIDEBAR_SECTIONS_START_STORAGE_KEY, SidebarSectionsStartUtil.EXPANDED);

  renderPhoneMenu(BASE_ROUTES_PATHS.HOME);

  expect(await screen.findByRole('button', { name: 'Books' })).toHaveAttribute('aria-expanded', 'true');
});
