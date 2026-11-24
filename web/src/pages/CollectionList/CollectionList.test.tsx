import { renderRoutes, screen, userEvent, waitFor, within } from '@test-utils';
import { liveSectionRoutes } from '@application/routes/featureRoutes/sectionRoutes';
import { FUNKO_SECTION_PATHS, sectionRoutesPaths } from '@application/routes/routesUtils';
import { SectionUtil } from '@app-types/utility';
import { http, HttpResponse } from 'msw/http';
import { mockStore } from '@mocks/mockStore';
import { server, TEST_BASE_API_URL } from '@mocks/server';
import { CONFLICT_STATUS } from '@utils/httpStatusUtils';
import { rowNamed } from '@test-utils/mockRows';

const WISHLIST_ID = 2;

it('shows every collection with its counts and marks the default one', async () => {
  renderRoutes(liveSectionRoutes, { initialEntries: [FUNKO_SECTION_PATHS.collections.BASE] });

  await screen.findByRole('link', { name: 'Owned' });

  const ownedCard = screen
    .getAllByRole('listitem')
    .find((card) => within(card).queryByRole('link', { name: 'Owned' }) !== null);

  expect(ownedCard).toHaveTextContent('Default');
  expect(ownedCard).toHaveTextContent(/24 items/);
  expect(screen.getByRole('link', { name: 'Wishlist' })).toBeVisible();
  expect(screen.getByRole('button', { name: 'Actions for Wishlist' })).toBeVisible();
});

it("shows a section's own collections with their counts outside Funko", async () => {
  const owned = mockStore.collections.find(
    (collection) => collection.section === SectionUtil.LEGO && collection.isDefault,
  );
  const ownedCount = mockStore.items.filter((item) => item.collectionId === owned?.id).length;
  renderRoutes(liveSectionRoutes, { initialEntries: [sectionRoutesPaths(SectionUtil.LEGO).collections.BASE] });

  await screen.findByRole('link', { name: 'Owned' });

  const ownedCard = screen
    .getAllByRole('listitem')
    .find((card) => within(card).queryByRole('link', { name: 'Owned' }) !== null);

  expect(ownedCard).toHaveTextContent('Default');
  expect(ownedCard).toHaveTextContent(new RegExp(`${ownedCount} items?`));
  expect(screen.getByRole('link', { name: 'Wishlist' })).toBeVisible();
});

it('exports the collection’s entries from the Export submenu of its actions', async () => {
  renderRoutes(liveSectionRoutes, { initialEntries: [FUNKO_SECTION_PATHS.collections.BASE] });

  await userEvent.click(await screen.findByRole('button', { name: 'Actions for Owned' }));
  await userEvent.click(await screen.findByRole('menuitem', { name: 'Export' }));

  const spreadsheet = await screen.findByRole('menuitem', { name: /Spreadsheet/ });

  expect(spreadsheet).toHaveAttribute(
    'href',
    expect.stringMatching(/\/export\/entries\.xlsx\?section=FUNKO&collectionId=\d+$/),
  );
  expect(spreadsheet).toHaveAttribute('download');
});

it('opens the edit dialog over the list, without leaving it, from a collection’s actions', async () => {
  renderRoutes(liveSectionRoutes, { initialEntries: [FUNKO_SECTION_PATHS.collections.BASE] });

  await userEvent.click(await screen.findByRole('button', { name: 'Actions for Wishlist' }));
  await userEvent.click(await screen.findByRole('menuitem', { name: 'Edit' }));

  expect(await screen.findByRole('dialog', { name: /Wishlist|Edit/ })).toBeVisible();
  // Still the list underneath (a modal dialog hides it from assistive tech, so it is queried as hidden).
  expect(screen.getByRole('heading', { level: 1, name: 'Collections', hidden: true })).toBeInTheDocument();
});

it('offers no Delete for Owned and the Wishlist, built into every section', async () => {
  renderRoutes(liveSectionRoutes, { initialEntries: [FUNKO_SECTION_PATHS.collections.BASE] });

  await userEvent.click(await screen.findByRole('button', { name: 'Actions for Wishlist' }));

  expect(await screen.findByRole('menuitem', { name: 'Delete' })).toHaveAttribute('aria-disabled', 'true');
});

// A collection of the user's own holding the only copy of one funko, moved there from the Wishlist.
function ownCollectionWithLastCopy() {
  const collectionId = Math.max(...mockStore.collections.map((collection) => collection.id)) + 1;
  const wishlistCopy = mockStore.items.find((item) => item.collectionId === WISHLIST_ID);
  const funko = mockStore.funkos.find((row) => row.id === wishlistCopy?.entryId);

  if (!wishlistCopy || !funko) throw new Error('The mock seed has no Wishlist item');

  mockStore.collections.push({
    ...rowNamed(mockStore.collections, 'Wishlist'),
    id: collectionId,
    name: 'For sale',
    isBuiltIn: false,
  });
  wishlistCopy.collectionId = collectionId;

  return { collectionId, funko };
}

it('asks again, naming the funko, before deleting a collection that holds its last copy', async () => {
  const { collectionId, funko } = ownCollectionWithLastCopy();
  renderRoutes(liveSectionRoutes, { initialEntries: [FUNKO_SECTION_PATHS.collections.BASE] });

  await userEvent.click(await screen.findByRole('button', { name: 'Actions for For sale' }));
  await userEvent.click(await screen.findByRole('menuitem', { name: 'Delete' }));
  await userEvent.click(within(await screen.findByRole('alertdialog')).getByRole('button', { name: 'Delete' }));

  const again = await screen.findByRole('alertdialog', { name: 'Delete 1 funko too?' });

  expect(again).toHaveTextContent(`For sale holds the last copy of "${funko.name}".`);

  await userEvent.click(within(again).getByRole('button', { name: 'Delete all' }));

  await waitFor(() => expect(mockStore.collections.some((collection) => collection.id === collectionId)).toBe(false));
  expect(mockStore.funkos.some((row) => row.id === funko.id)).toBe(false);
});

it('says why in the dialog, and keeps it open, when a delete is refused', async () => {
  const collectionId = Math.max(...mockStore.collections.map((collection) => collection.id)) + 1;
  const refusal = 'The collection changed while it was being deleted. Try again';
  mockStore.collections.push({
    ...rowNamed(mockStore.collections, 'Wishlist'),
    id: collectionId,
    name: 'Trades',
    isBuiltIn: false,
  });
  server.use(
    http.delete(`${TEST_BASE_API_URL}/collections/:collectionId`, () =>
      HttpResponse.json({ code: 'CONFLICT', message: refusal }, { status: CONFLICT_STATUS }),
    ),
  );
  renderRoutes(liveSectionRoutes, { initialEntries: [FUNKO_SECTION_PATHS.collections.BASE] });

  await userEvent.click(await screen.findByRole('button', { name: 'Actions for Trades' }));
  await userEvent.click(await screen.findByRole('menuitem', { name: 'Delete' }));
  const dialog = await screen.findByRole('alertdialog', { name: 'Delete Trades?' });
  await userEvent.click(within(dialog).getByRole('button', { name: 'Delete' }));

  expect(await within(dialog).findByRole('alert')).toHaveTextContent(refusal);
  expect(mockStore.collections.some((collection) => collection.id === collectionId)).toBe(true);
});
