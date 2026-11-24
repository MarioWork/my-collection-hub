import { renderRoutes, screen, userEvent, within } from '@test-utils';
import {
  BASE_ROUTES_PATHS,
  IMAGE_ROUTES_PATHS,
  FUNKO_SECTION_PATHS,
  sectionRoutesPaths,
} from '@application/routes/routesUtils';
import { SidebarProvider } from '@components/ui/sidebar';
import { SectionUtil, SidebarSectionsStartUtil } from '@app-types/utility';
import { SECTION_NAMES, SECTIONS_ON_SCREEN } from '@test-utils/sectionsOnScreen';
import { SIDEBAR_SECTIONS_START_STORAGE_KEY } from '@hooks/useSidebarSectionsStart';
import { SECTIONS_STORAGE_KEY } from '@utils/storageKeyUtils';
import {
  DEFAULT_SECTION_PREFERENCES,
  moveSection,
  serializeSectionPreferences,
  showSection,
} from '@utils/sectionPreferenceUtils';
import AppSidebar from './AppSidebar';
import SidebarSectionsProvider from './SidebarSectionsProvider';

const renderSidebar = (path: string, isExpanded = true) =>
  renderRoutes(
    [
      {
        path,
        element: (
          <SidebarSectionsProvider>
            <SidebarProvider defaultOpen={isExpanded}>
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

it.each(SECTIONS_ON_SCREEN)(
  'lists Home and Search, the %s section with its pages, and Images',
  async (section, sectionName, listName) => {
    const paths = sectionRoutesPaths(section);

    renderSidebar(paths.HOME);

    expect(await screen.findByRole('link', { name: 'Home' })).toHaveAttribute('href', BASE_ROUTES_PATHS.HOME);
    expect(screen.getByRole('link', { name: 'Search' })).toHaveAttribute('href', BASE_ROUTES_PATHS.SEARCH);

    const pages = screen.getByRole('list', { name: `${sectionName} pages` });

    expect(within(pages).getByRole('link', { name: 'Overview' })).toHaveAttribute('href', paths.HOME);
    expect(within(pages).getByRole('link', { name: listName })).toHaveAttribute('href', paths.entries.BASE);
    expect(within(pages).queryByRole('link', { name: 'All items' })).not.toBeInTheDocument();
    expect(within(pages).getByRole('link', { name: 'Collections' })).toHaveAttribute('href', paths.collections.BASE);
    expect(within(pages).getByRole('link', { name: 'Tags' })).toHaveAttribute('href', paths.tags.BASE);
    expect(within(pages).getByRole('link', { name: 'Configurations' })).toHaveAttribute(
      'href',
      paths.configurations.BASE,
    );
    expect(screen.getByRole('link', { name: 'Images' })).toHaveAttribute('href', IMAGE_ROUTES_PATHS.BASE);
  },
);

it('shows a collapsed item for each of the five sections outside every section', async () => {
  renderSidebar(BASE_ROUTES_PATHS.HOME);

  await screen.findByRole('button', { name: 'Funko' });

  for (const section of SECTION_NAMES) {
    expect(screen.getByRole('button', { name: section })).toHaveAttribute('aria-expanded', 'false');
    expect(screen.queryByRole('list', { name: `${section} pages` })).not.toBeInTheDocument();
  }

  expect(screen.queryByRole('link', { name: 'Overview' })).not.toBeInTheDocument();
});

it('lists only the sections shown in Settings, in their order, while a hidden one stays open on its own page', async () => {
  const preferences = moveSection(
    showSection(DEFAULT_SECTION_PREFERENCES, SectionUtil.STATUES, false),
    SectionUtil.BOOKS,
    -4,
  );
  window.localStorage.setItem(SECTIONS_STORAGE_KEY, serializeSectionPreferences(preferences));

  renderSidebar(BASE_ROUTES_PATHS.HOME);

  const sections = await screen.findByRole('list', { name: 'Sections' });
  const sectionNames = within(sections)
    .getAllByRole('button')
    .map((button) => button.textContent);

  expect(sectionNames).toEqual(['Books', 'Funko', 'Media', 'Lego']);
});

it.each(SECTIONS_ON_SCREEN)(
  'opens the %s section when its page is on screen and leaves the others collapsed',
  async (section, sectionName) => {
    renderSidebar(sectionRoutesPaths(section).collections.detail('1'));

    expect(await screen.findByRole('button', { name: sectionName })).toHaveAttribute('aria-expanded', 'true');

    for (const otherName of SECTION_NAMES.filter((name) => name !== sectionName)) {
      expect(screen.getByRole('button', { name: otherName })).toHaveAttribute('aria-expanded', 'false');
    }
  },
);

it('marks the current section’s item, even while it is closed', async () => {
  renderSidebar(FUNKO_SECTION_PATHS.collections.detail('1'));

  const funkoToggle = await screen.findByRole('button', { name: 'Funko' });

  expect(funkoToggle).toHaveAttribute('aria-current', 'true');
  expect(screen.getByRole('button', { name: 'Statues' })).not.toHaveAttribute('aria-current');

  await userEvent.click(funkoToggle);

  expect(funkoToggle).toHaveAttribute('aria-expanded', 'false');
  expect(funkoToggle).toHaveAttribute('aria-current', 'true');
});

it('marks only the page on screen inside the section, not its Overview', async () => {
  renderSidebar(FUNKO_SECTION_PATHS.collections.detail('1'));

  const funko = await screen.findByRole('list', { name: 'Funko pages' });

  expect(within(funko).getByRole('link', { name: 'Collections' })).toHaveAttribute('aria-current', 'page');
  expect(within(funko).getByRole('link', { name: 'Overview' })).not.toHaveAttribute('aria-current');
});

it('opens and closes a section from its item, with the keyboard too', async () => {
  renderSidebar(BASE_ROUTES_PATHS.HOME);

  const statuesToggle = await screen.findByRole('button', { name: 'Statues' });

  await userEvent.click(statuesToggle);

  expect(statuesToggle).toHaveAttribute('aria-expanded', 'true');
  expect(
    within(screen.getByRole('list', { name: 'Statues pages' })).getByRole('link', { name: 'Overview' }),
  ).toBeVisible();

  await userEvent.click(statuesToggle);

  expect(statuesToggle).toHaveAttribute('aria-expanded', 'false');

  // Statues is closed again, so the next stop is the Media section's item.
  await userEvent.tab();

  const mediaToggle = screen.getByRole('button', { name: 'Media' });

  expect(mediaToggle).toHaveFocus();

  await userEvent.keyboard('{Enter}');

  expect(mediaToggle).toHaveAttribute('aria-expanded', 'true');
});

it('starts every section open when Settings says so', async () => {
  window.localStorage.setItem(SIDEBAR_SECTIONS_START_STORAGE_KEY, SidebarSectionsStartUtil.EXPANDED);

  renderSidebar(BASE_ROUTES_PATHS.HOME);

  expect(await screen.findByRole('button', { name: 'Lego' })).toHaveAttribute('aria-expanded', 'true');
  expect(screen.getByRole('button', { name: 'Books' })).toHaveAttribute('aria-expanded', 'true');
});

it('expands the icon-only sidebar and opens the section when its icon is clicked', async () => {
  window.localStorage.setItem(SIDEBAR_SECTIONS_START_STORAGE_KEY, SidebarSectionsStartUtil.EXPANDED);

  renderSidebar(BASE_ROUTES_PATHS.HOME, false);

  expect(await screen.findByRole('button', { name: 'Expand sidebar' })).toBeInTheDocument();

  const legoToggle = screen.getByRole('button', { name: 'Lego' });

  expect(legoToggle).toHaveAttribute('aria-expanded', 'false');

  await userEvent.click(legoToggle);

  expect(screen.getByRole('button', { name: 'Collapse sidebar' })).toBeInTheDocument();
  expect(legoToggle).toHaveAttribute('aria-expanded', 'true');
  expect(
    within(screen.getByRole('list', { name: 'Lego pages' })).getByRole('link', { name: 'Overview' }),
  ).toBeVisible();
});
