import { http, HttpResponse } from 'msw/http';
import { deferred, renderRoutes, screen, userEvent, waitFor, within } from '@test-utils';
import { liveSectionRoutes } from '@application/routes/featureRoutes/sectionRoutes';
import { FUNKO_ROUTES_PATHS } from '@application/routes/routesUtils';
import { mockStore } from '@mocks/mockStore';
import { server, TEST_BASE_API_URL } from '@mocks/server';
import { CONFLICT_STATUS, SERVER_ERROR_STATUS } from '@utils/httpStatusUtils';
import { LAST_COPY_ERROR_CODE } from '@utils/lastCopyUtils';

const WISHLIST_NAME = 'Wishlist';

// A funko the seed does not have on the Wishlist yet.
function funkoOffTheWishlist() {
  const wishlist = mockStore.collections.find((collection) => collection.name === WISHLIST_NAME);
  const wishedIds = new Set(
    mockStore.items.filter((item) => item.collectionId === wishlist?.id).map((item) => item.entryId),
  );

  return mockStore.funkos.find((funko) => !wishedIds.has(funko.id));
}

it('exports the funko as a spreadsheet, CSV or JSON from its Export button', async () => {
  const [funko] = mockStore.funkos;
  renderRoutes(liveSectionRoutes, { initialEntries: [FUNKO_ROUTES_PATHS.detail(String(funko?.id))] });

  await userEvent.click(await screen.findByRole('button', { name: `Export ${funko?.name}` }));

  const spreadsheet = await screen.findByRole('menuitem', { name: /Spreadsheet/ });

  expect(spreadsheet).toHaveAttribute(
    'href',
    expect.stringMatching(new RegExp(`/export/entries\\.xlsx\\?section=FUNKO&entryId=${funko?.id}$`)),
  );
  expect(spreadsheet).toHaveAttribute('download');
  expect(screen.getByRole('menuitem', { name: /JSON/ })).toHaveAttribute(
    'href',
    expect.stringContaining('entries.json'),
  );
});

it('announces, as an alert in the dialog, that the delete failed', async () => {
  const [funko] = mockStore.funkos;
  server.use(
    http.delete(`${TEST_BASE_API_URL}/funkos/:funkoId`, () =>
      HttpResponse.json({ code: 'INTERNAL_ERROR', message: 'Something went wrong' }, { status: SERVER_ERROR_STATUS }),
    ),
  );
  renderRoutes(liveSectionRoutes, { initialEntries: [FUNKO_ROUTES_PATHS.detail(String(funko?.id))] });

  await userEvent.click(await screen.findByRole('button', { name: `Actions for ${funko?.name}` }));
  await userEvent.click(await screen.findByRole('menuitem', { name: 'Delete' }));
  const dialog = await screen.findByRole('alertdialog');
  await userEvent.click(within(dialog).getByRole('button', { name: 'Delete' }));

  expect(await within(dialog).findByRole('alert')).toHaveTextContent(/Please try again/);
});

it('shows the Wishlist toggle pressed at once and flips it back when the add fails', async () => {
  const funko = funkoOffTheWishlist();
  const answer = deferred<Response>();
  server.use(http.post(`${TEST_BASE_API_URL}/collections/:collectionId/items`, () => answer.promise));
  renderRoutes(liveSectionRoutes, { initialEntries: [FUNKO_ROUTES_PATHS.detail(String(funko?.id))] });

  const toggle = await screen.findByRole('button', { name: WISHLIST_NAME });
  expect(toggle).toHaveAttribute('aria-pressed', 'false');

  await userEvent.click(toggle);

  expect(screen.getByRole('button', { name: WISHLIST_NAME })).toHaveAttribute('aria-pressed', 'true');

  answer.resolve(
    HttpResponse.json({ code: 'INTERNAL_ERROR', message: 'Something went wrong' }, { status: SERVER_ERROR_STATUS }),
  );

  await waitFor(() =>
    expect(screen.getByRole('button', { name: WISHLIST_NAME })).toHaveAttribute('aria-pressed', 'false'),
  );
});

it('links to the funko that already exists when an edit makes it a copy of one', async () => {
  const ironMan = mockStore.funkos.find((funko) => funko.name === 'Iron Man');
  const deadpool = mockStore.funkos.find((funko) => funko.name === 'Deadpool');
  renderRoutes(liveSectionRoutes, { initialEntries: [FUNKO_ROUTES_PATHS.edit(String(ironMan?.id))] });

  const nameField = await screen.findByRole('textbox', { name: 'Name' });
  const numberField = screen.getByRole('textbox', { name: 'Number' });
  await userEvent.clear(nameField);
  await userEvent.type(nameField, deadpool?.name ?? '');
  await userEvent.clear(numberField);
  await userEvent.type(numberField, deadpool?.number ?? '');
  await userEvent.click(screen.getByRole('button', { name: 'Save changes' }));

  const alert = await screen.findByRole('alert');

  expect(alert).toHaveTextContent('This funko already exists');
  expect(within(alert).getByRole('link', { name: 'Open it' })).toHaveAttribute(
    'href',
    FUNKO_ROUTES_PATHS.detail(String(deadpool?.id)),
  );
});

it('starts with an only collection folded to a quick look, and unfolds it, notes included', async () => {
  const itemWithNotes = mockStore.items.find(
    (item) => item.notes !== null && mockStore.items.filter((other) => other.entryId === item.entryId).length === 1,
  );
  if (!itemWithNotes) throw new Error('The mock seed has no single-copy funko with notes');
  const collection = mockStore.collections.find((candidate) => candidate.id === itemWithNotes.collectionId);
  renderRoutes(liveSectionRoutes, { initialEntries: [FUNKO_ROUTES_PATHS.detail(String(itemWithNotes.entryId))] });

  const toggle = await screen.findByRole('button', { name: collection?.name, expanded: false });

  expect(toggle).toHaveAccessibleDescription(new RegExp(`^×${itemWithNotes.quantity}`));

  await userEvent.click(toggle);

  expect(toggle).toHaveAttribute('aria-expanded', 'true');
  expect(screen.getByText('Notes')).toBeVisible();
  expect(screen.getByText(itemWithNotes.notes ?? '')).toBeVisible();
});

it('starts with every collection folded when a funko is in several', async () => {
  const funkoCopy = mockStore.items.find((item) => mockStore.funkos.some((funko) => funko.id === item.entryId));
  const funkoCollectionIds = new Set(
    mockStore.items
      .filter((item) => mockStore.funkos.some((funko) => funko.id === item.entryId))
      .map((item) => item.collectionId),
  );
  const otherCollectionId = [...funkoCollectionIds].find((id) => id !== funkoCopy?.collectionId);
  if (!funkoCopy || otherCollectionId === undefined)
    throw new Error('The mock seed has fewer than two Funko collections');
  const nextItemId = Math.max(...mockStore.items.map((item) => item.id)) + 1;
  mockStore.items.push({ ...funkoCopy, id: nextItemId, collectionId: otherCollectionId });
  const entryId = funkoCopy.entryId;
  renderRoutes(liveSectionRoutes, { initialEntries: [FUNKO_ROUTES_PATHS.detail(String(entryId))] });

  const memberships = await screen.findByRole('region', { name: 'Collections' });
  const copies = mockStore.items.filter((item) => item.entryId === entryId);
  const collectionNames = mockStore.collections
    .filter((collection) => copies.some((copy) => copy.collectionId === collection.id))
    .map((collection) => collection.name);

  expect(collectionNames.length).toBeGreaterThan(1);
  collectionNames.forEach((name) =>
    expect(within(memberships).getByRole('button', { name, expanded: false })).toBeVisible(),
  );
});

it('asks to delete the funko when an edit takes away what the API says is its last copy', async () => {
  const ironMan = mockStore.funkos.find((funko) => funko.name === 'Iron Man');
  server.use(
    http.delete(`${TEST_BASE_API_URL}/collections/:collectionId/items/:itemId`, () =>
      HttpResponse.json(
        { code: LAST_COPY_ERROR_CODE, message: 'This is the last copy', entryIds: [ironMan?.id] },
        { status: CONFLICT_STATUS },
      ),
    ),
  );
  renderRoutes(liveSectionRoutes, { initialEntries: [FUNKO_ROUTES_PATHS.edit(String(ironMan?.id))] });

  const picker = await screen.findByRole('combobox', { name: 'In collections' });
  // Backspace in the empty input drops Owned, its one chip; then the Wishlist goes in.
  await userEvent.click(picker);
  await userEvent.keyboard('{Backspace}');
  await userEvent.type(picker, 'Wish');
  await userEvent.click(await screen.findByRole('option', { name: 'Wishlist' }));
  await userEvent.click(screen.getByRole('textbox', { name: 'Name' }));
  await userEvent.click(screen.getByRole('button', { name: 'Save changes' }));

  expect(await screen.findByRole('alertdialog', { name: 'This is the last copy of Iron Man' })).toBeVisible();
});
