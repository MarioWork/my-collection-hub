import { renderRoutes, screen, userEvent, within } from '@test-utils';
import {
  BASE_ROUTES_PATHS,
  FUNKO_ROUTES_PATHS,
  IMAGE_ROUTES_PATHS,
  FUNKO_SECTION_PATHS,
} from '@application/routes/routesUtils';
import { SidebarProvider } from '@components/ui/sidebar';
import { SidebarSectionsStartUtil } from '@app-types/utility';
import { SIDEBAR_SECTIONS_START_STORAGE_KEY } from '@hooks/useSidebarSectionsStart';
import AppSidebar from './AppSidebar';
import SidebarSectionsProvider from './SidebarSectionsProvider';

const SECTION_NAMES = ['Funko', 'Statues', 'Media', 'Lego', 'Books'];

const renderSidebar = (path: string) =>
  renderRoutes(
    [
      {
        path,
        element: (
          <SidebarSectionsProvider>
            <SidebarProvider>
              <AppSidebar />
            </SidebarProvider>
          </SidebarSectionsProvider>
        ),
      },
    ],
    { initialEntries: [path] },
  );

beforeEach(() => {
  window.localStorage.clear();
});

it('lists Home and Search, the Funko section with its pages, and Images', async () => {
  renderSidebar(FUNKO_SECTION_PATHS.HOME);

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

it('shows a collapsed group for each of the five sections outside every section', async () => {
  renderSidebar(BASE_ROUTES_PATHS.HOME);

  await screen.findByRole('group', { name: 'Funko' });

  for (const section of SECTION_NAMES) {
    expect(screen.getByRole('group', { name: section })).toBeVisible();
    expect(screen.getByRole('button', { name: section })).toHaveAttribute('aria-expanded', 'false');
  }

  expect(screen.queryByRole('link', { name: 'Overview' })).not.toBeInTheDocument();
});

it('opens the group holding the page on screen and leaves the others collapsed', async () => {
  renderSidebar(FUNKO_SECTION_PATHS.collections.detail('1'));

  expect(await screen.findByRole('button', { name: 'Funko' })).toHaveAttribute('aria-expanded', 'true');
  expect(screen.getByRole('button', { name: 'Statues' })).toHaveAttribute('aria-expanded', 'false');
});

it('marks only the page on screen inside the section, not its Overview', async () => {
  renderSidebar(FUNKO_SECTION_PATHS.collections.detail('1'));

  const funko = await screen.findByRole('group', { name: 'Funko' });

  expect(within(funko).getByRole('link', { name: 'Collections' })).toHaveAttribute('data-active');
  expect(within(funko).getByRole('link', { name: 'Overview' })).not.toHaveAttribute('data-active');
});

it('opens and closes a group from its name, with the keyboard too', async () => {
  renderSidebar(BASE_ROUTES_PATHS.HOME);

  const statuesToggle = await screen.findByRole('button', { name: 'Statues' });

  await userEvent.click(statuesToggle);

  expect(statuesToggle).toHaveAttribute('aria-expanded', 'true');
  expect(within(screen.getByRole('group', { name: 'Statues' })).getByRole('link', { name: 'Overview' })).toBeVisible();

  await userEvent.click(statuesToggle);

  expect(statuesToggle).toHaveAttribute('aria-expanded', 'false');

  // Statues is closed again, so the next stop is the Media group's name.
  await userEvent.tab();

  const mediaToggle = screen.getByRole('button', { name: 'Media' });

  expect(mediaToggle).toHaveFocus();

  await userEvent.keyboard('{Enter}');

  expect(mediaToggle).toHaveAttribute('aria-expanded', 'true');
});

it('starts every group open when Settings says so', async () => {
  window.localStorage.setItem(SIDEBAR_SECTIONS_START_STORAGE_KEY, SidebarSectionsStartUtil.EXPANDED);

  renderSidebar(BASE_ROUTES_PATHS.HOME);

  expect(await screen.findByRole('button', { name: 'Lego' })).toHaveAttribute('aria-expanded', 'true');
  expect(screen.getByRole('button', { name: 'Books' })).toHaveAttribute('aria-expanded', 'true');
});
