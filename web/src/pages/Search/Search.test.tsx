import { renderRoutes, screen, userEvent } from '@test-utils';
import { SectionUtil } from '@app-types/utility';
import { BASE_ROUTES_PATHS } from '@application/routes/routesUtils';
import { saveShownSections } from '@test-utils/sectionPreferences';

// A letter in some entry of every seeded section.
const COMMON_LETTER = 'e';
// Each section's group is named after its entries.
const SECTION_GROUP_NAMES = ['Funkos', 'Statues', 'Titles', 'Sets', 'Books'];

const routes = [{ path: BASE_ROUTES_PATHS.SEARCH, lazy: () => import('./Search.route') }];

const sectionGroupNames = () =>
  screen
    .getAllByRole('region')
    .map((group) => group.getAttribute('aria-label'))
    .filter((name) => name !== null && SECTION_GROUP_NAMES.includes(name));

beforeEach(() => {
  window.localStorage.clear();
});

it('groups the hits by the sections shown in Settings, in their order', async () => {
  saveShownSections([SectionUtil.BOOKS, SectionUtil.FUNKO, SectionUtil.MEDIA, SectionUtil.LEGO], [SectionUtil.STATUES]);

  renderRoutes(routes, { initialEntries: [BASE_ROUTES_PATHS.SEARCH] });

  await userEvent.type(await screen.findByRole('textbox', { name: /^Search entries/ }), COMMON_LETTER);

  expect(await screen.findByRole('region', { name: 'Books' })).toBeVisible();
  expect(sectionGroupNames()).toEqual(['Books', 'Funkos', 'Titles', 'Sets']);
});
