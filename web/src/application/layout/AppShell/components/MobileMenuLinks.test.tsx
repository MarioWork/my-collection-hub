import { renderRoutes, screen, userEvent, within } from '@test-utils';
import { BASE_ROUTES_PATHS, IMAGE_ROUTES_PATHS, sectionRoutesPaths } from '@application/routes/routesUtils';
import { SectionUtil, SidebarSectionsStartUtil } from '@app-types/utility';
import { SIDEBAR_SECTIONS_START_STORAGE_KEY } from '@hooks/useSidebarSectionsStart';
import MobileMenuLinks from './MobileMenuLinks';
import SidebarSectionsProvider from './SidebarSectionsProvider';

// Each section, its name in the navigation and the name of its list.
const SECTIONS_ON_SCREEN = [
  [SectionUtil.FUNKO, 'Funko', 'Funkos'],
  [SectionUtil.STATUES, 'Statues', 'Statues'],
  [SectionUtil.MEDIA, 'Media', 'Titles'],
  [SectionUtil.LEGO, 'Lego', 'Sets'],
  [SectionUtil.BOOKS, 'Books', 'Books'],
] as const;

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

it.each(SECTIONS_ON_SCREEN)(
  'lists the %s section’s pages under its item, then Images and Settings, in the phone menu',
  async (section, sectionName, listName) => {
    const paths = sectionRoutesPaths(section);

    renderPhoneMenu(paths.HOME);

    const pages = await screen.findByRole('list', { name: `${sectionName} pages` });

    expect(within(pages).getByRole('link', { name: listName })).toHaveAttribute('href', paths.entries.BASE);
    expect(within(pages).getByRole('link', { name: 'Collections' })).toHaveAttribute('href', paths.collections.BASE);
    expect(within(pages).getByRole('link', { name: 'Tags' })).toHaveAttribute('href', paths.tags.BASE);
    expect(within(pages).getByRole('link', { name: 'Configurations' })).toHaveAttribute(
      'href',
      paths.configurations.BASE,
    );
    expect(screen.getByRole('link', { name: 'Images' })).toHaveAttribute('href', IMAGE_ROUTES_PATHS.BASE);
    expect(screen.getByRole('link', { name: 'Settings' })).toHaveAttribute('href', BASE_ROUTES_PATHS.SETTINGS);
  },
);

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
