import { renderRoutes, waitFor } from '@test-utils';
import { SectionUtil } from '@app-types/utility';
import routes from '.';
import {
  ADD_ROUTES_PATHS,
  COLLECTION_ROUTES_PATHS,
  FUNKO_ROUTES_PATHS,
  ITEM_ROUTES_PATHS,
  SECTION_ROUTES_PATHS,
  TAG_ROUTES_PATHS,
} from './routesUtils';

const FUNKO_CONFIGURATIONS = SECTION_ROUTES_PATHS.configurations(SectionUtil.FUNKO);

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
  ['/add', ADD_ROUTES_PATHS.BASE],
  ['/collections', COLLECTION_ROUTES_PATHS.BASE],
  ['/collections/1', COLLECTION_ROUTES_PATHS.detail('1')],
  ['/items?tagId=1', `${ITEM_ROUTES_PATHS.BASE}?tagId=1`],
  ['/tags', TAG_ROUTES_PATHS.BASE],
  ['/categories', FUNKO_CONFIGURATIONS],
  ['/series', FUNKO_CONFIGURATIONS],
])('sends the old address %s to %s in the Funko section', async (oldAddress, newAddress) => {
  expect(await landingPathOf(oldAddress)).toBe(newAddress);
});
