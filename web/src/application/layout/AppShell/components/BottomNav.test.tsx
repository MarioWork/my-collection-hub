import { renderRoutes, screen, userEvent, within } from '@test-utils';
import { SectionUtil } from '@app-types/utility';
import { BASE_ROUTES_PATHS, FUNKO_SECTION_PATHS, sectionRoutesPaths } from '@application/routes/routesUtils';
import { saveShownSections } from '@test-utils/sectionPreferences';
import BottomNav from './BottomNav';

const LEGO_PATHS = sectionRoutesPaths(SectionUtil.LEGO);

const ANY_PATH = '*';

const renderBottomNav = (path: string) =>
  renderRoutes([{ path: ANY_PATH, element: <BottomNav /> }], { initialEntries: [path] });

const bottomBar = () => screen.getByRole('navigation', { name: 'Main' });

beforeEach(() => {
  window.localStorage.clear();
});

it('shows the Funko section’s list and collections before any section was visited', async () => {
  renderBottomNav(BASE_ROUTES_PATHS.HOME);

  const bar = await screen.findByRole('navigation', { name: 'Main' });

  expect(within(bar).getByRole('link', { name: 'Funkos' })).toHaveAttribute('href', FUNKO_SECTION_PATHS.entries.BASE);
  expect(within(bar).getByRole('link', { name: 'Collections' })).toHaveAttribute(
    'href',
    FUNKO_SECTION_PATHS.collections.BASE,
  );
});

it('follows the section on screen: the Lego sets and the Lego collections', async () => {
  renderBottomNav(LEGO_PATHS.entries.BASE);

  const bar = await screen.findByRole('navigation', { name: 'Main' });

  expect(within(bar).getByRole('link', { name: 'Sets' })).toHaveAttribute('href', LEGO_PATHS.entries.BASE);
  expect(within(bar).getByRole('link', { name: 'Sets' })).toHaveAttribute('aria-current', 'page');
  expect(within(bar).getByRole('link', { name: 'Collections' })).toHaveAttribute('href', LEGO_PATHS.collections.BASE);
  expect(within(bar).queryByRole('link', { name: 'Funkos' })).not.toBeInTheDocument();
});

it('keeps the last section visited on pages outside every section', async () => {
  renderBottomNav(LEGO_PATHS.collections.BASE);

  await userEvent.click(await screen.findByRole('link', { name: 'Home' }));

  // The navigation renders in a transition, which may land after the click resolves under a busy parallel run:
  // wait for Home to become the current page instead of asserting it at once.
  expect(await within(bottomBar()).findByRole('link', { name: 'Home', current: 'page' })).toBeInTheDocument();
  expect(within(bottomBar()).getByRole('link', { name: 'Sets' })).toHaveAttribute('href', LEGO_PATHS.entries.BASE);
});

it('shows the first section shown in Settings before any section was visited', async () => {
  saveShownSections([SectionUtil.LEGO, SectionUtil.FUNKO]);

  renderBottomNav(BASE_ROUTES_PATHS.HOME);

  const bar = await screen.findByRole('navigation', { name: 'Main' });

  expect(within(bar).getByRole('link', { name: 'Sets' })).toHaveAttribute('href', LEGO_PATHS.entries.BASE);
});
