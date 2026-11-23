import { renderRoutes, waitFor } from '@test-utils';
import routes from '.';
import { SectionUtil } from '@app-types/utility';
import { FUNKO_ROUTES_PATHS, FUNKO_SECTION_PATHS, sectionRoutesPaths } from './routesUtils';

const FUNKO_CONFIGURATIONS = FUNKO_SECTION_PATHS.configurations.BASE;

// The whole route table, signed in (the mock store's default), so each old address lands where a bookmark would.
async function landingPathOf(oldAddress: string): Promise<string> {
  const { router } = renderRoutes(routes, { initialEntries: [oldAddress] });

  await waitFor(() => expect(router.state.navigation.state).toBe('idle'));
  await waitFor(() => expect(router.state.location.pathname).not.toBe(oldAddress.split('?')[0]));

  const { pathname, search } = router.state.location;

  return `${pathname}${search}`;
}

it.each([
  ['/funkos?q=yoda', `${FUNKO_ROUTES_PATHS.BASE}?q=yoda`],
  ['/funkos/3', FUNKO_ROUTES_PATHS.detail('3')],
  ['/funkos/3/edit', FUNKO_ROUTES_PATHS.edit('3')],
  ['/add', FUNKO_SECTION_PATHS.ADD],
  ['/collections', FUNKO_SECTION_PATHS.collections.BASE],
  ['/collections/1', FUNKO_SECTION_PATHS.collections.detail('1')],
  ['/items?tagId=1', `${FUNKO_SECTION_PATHS.ITEMS}?tagId=1`],
  ['/tags', FUNKO_SECTION_PATHS.tags.BASE],
  ['/categories', FUNKO_CONFIGURATIONS],
  ['/series', FUNKO_CONFIGURATIONS],
])('sends the old address %s to %s in the Funko section', async (oldAddress, newAddress) => {
  expect(await landingPathOf(oldAddress)).toBe(newAddress);
});

it.each([SectionUtil.STATUES, SectionUtil.MEDIA, SectionUtil.BOOKS, SectionUtil.LEGO])(
  'opens the %s section on its catalogue',
  async (section) => {
    const paths = sectionRoutesPaths(section);

    expect(await landingPathOf(paths.HOME)).toBe(paths.catalogue.BASE);
  },
);
