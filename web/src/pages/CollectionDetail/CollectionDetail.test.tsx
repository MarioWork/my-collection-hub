import { render, renderRoutes, screen, userEvent, waitFor, within } from '@test-utils';
import { liveSectionRoutes } from '@application/routes/featureRoutes/sectionRoutes';
import { FUNKO_SECTION_PATHS, sectionRoutesPaths } from '@application/routes/routesUtils';
import { SectionUtil } from '@app-types/utility';
import { Toaster } from '@components/ui/toast';
import { mockStore } from '@mocks/mockStore';
import { entryRows } from '@mocks/mockEntries';
import type { MockItemRow } from '@mocks/mockStore.type';
import { WISHLIST_COLLECTION_NAME } from '@utils/collectionUtils';

// The fields Undo must bring back; ids and dates are the server's to set again.
function savedFields({
  quantity,
  condition,
  purchasePriceCents,
  purchaseCurrency,
  purchasedAt,
  notes,
  tagIds,
}: MockItemRow) {
  return { quantity, condition, purchasePriceCents, purchaseCurrency, purchasedAt, notes, tagIds };
}

// An Owned item with notes and tags, whose funko name appears once in Owned (its ⋯ button is then unambiguous).
function richOwnedItem() {
  const owned = mockStore.collections.find((collection) => collection.isDefault);
  const ownedItems = mockStore.items.filter((item) => item.collectionId === owned?.id);
  const nameOf = (item: MockItemRow) => mockStore.funkos.find((funko) => funko.id === item.entryId)?.name ?? '';
  const isUniqueName = (item: MockItemRow) => ownedItems.filter((other) => nameOf(other) === nameOf(item)).length === 1;
  const item = ownedItems.find(
    (candidate) => candidate.notes && candidate.tagIds.length > 0 && isUniqueName(candidate),
  );

  if (!owned || !item) throw new Error('The mock seed has no such Owned item');

  return { collectionId: owned.id, item, funkoName: nameOf(item) };
}

// A second copy of the item's funko, in the Wishlist: removing the Owned one is then not its last copy.
function addWishlistCopy(item: MockItemRow) {
  const wishlist = mockStore.collections.find(
    (collection) => collection.name === WISHLIST_COLLECTION_NAME && !collection.isDefault,
  );
  const id = Math.max(...mockStore.items.map((row) => row.id)) + 1;

  mockStore.items.push({ ...item, id, collectionId: wishlist?.id ?? 0, tagIds: [] });
}

it('puts a removed item back with all its details when Undo is pressed', async () => {
  const { collectionId, item, funkoName } = richOwnedItem();
  addWishlistCopy(item);
  render(<Toaster />);
  renderRoutes(liveSectionRoutes, { initialEntries: [FUNKO_SECTION_PATHS.collections.detail(String(collectionId))] });

  await userEvent.click(await screen.findByRole('button', { name: `Actions for ${funkoName}` }));
  await userEvent.click(await screen.findByRole('menuitem', { name: 'Remove' }));
  await userEvent.click(await screen.findByRole('button', { name: 'Undo' }));

  await waitFor(() =>
    expect(
      mockStore.items.filter((row) => row.collectionId === collectionId && row.entryId === item.entryId),
    ).toHaveLength(1),
  );
  const restored = mockStore.items.find((row) => row.collectionId === collectionId && row.entryId === item.entryId);
  expect(restored && savedFields(restored)).toEqual(savedFields(item));
});

it('asks to delete the funko when its last copy is removed, and stays on the collection once deleted', async () => {
  const { collectionId, item, funkoName } = richOwnedItem();
  render(<Toaster />);
  renderRoutes(liveSectionRoutes, { initialEntries: [FUNKO_SECTION_PATHS.collections.detail(String(collectionId))] });

  await userEvent.click(await screen.findByRole('button', { name: `Actions for ${funkoName}` }));
  await userEvent.click(await screen.findByRole('menuitem', { name: 'Remove' }));

  const dialog = await screen.findByRole('alertdialog', { name: `This is the last copy of ${funkoName}` });

  expect(dialog).toHaveTextContent(`Delete ${funkoName} and its images?`);

  await userEvent.click(within(dialog).getByRole('button', { name: 'Delete' }));

  await waitFor(() => expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument());
  expect(mockStore.funkos.some((funko) => funko.id === item.entryId)).toBe(false);
  expect(screen.getByRole('heading', { level: 1, name: 'Owned' })).toBeVisible();
  expect(screen.queryByRole('button', { name: `Actions for ${funkoName}` })).not.toBeInTheDocument();
});

it('keeps the copy when the last-copy question is cancelled', async () => {
  const { collectionId, item, funkoName } = richOwnedItem();
  renderRoutes(liveSectionRoutes, { initialEntries: [FUNKO_SECTION_PATHS.collections.detail(String(collectionId))] });

  await userEvent.click(await screen.findByRole('button', { name: `Actions for ${funkoName}` }));
  await userEvent.click(await screen.findByRole('menuitem', { name: 'Remove' }));
  const dialog = await screen.findByRole('alertdialog', { name: `This is the last copy of ${funkoName}` });
  await userEvent.click(within(dialog).getByRole('button', { name: 'Cancel' }));

  expect(mockStore.items.some((row) => row.id === item.id)).toBe(true);
  expect(screen.getByRole('button', { name: `Actions for ${funkoName}` })).toBeVisible();
});

// A section's default collection ("Owned") and its items whose entry name appears once there.
function ownedOf(section: SectionUtil) {
  const owned = mockStore.collections.find((collection) => collection.section === section && collection.isDefault);
  const ownedItems = mockStore.items.filter((item) => item.collectionId === owned?.id);
  const nameOf = (item: MockItemRow) => entryRows().find((entry) => entry.id === item.entryId)?.name ?? '';
  const isUniqueName = (item: MockItemRow) => ownedItems.filter((other) => nameOf(other) === nameOf(item)).length === 1;

  if (!owned) throw new Error(`The mock seed has no ${section} Owned collection`);

  return { owned, items: ownedItems.filter(isUniqueName), nameOf };
}

it("shows a statue's maker and scale on its card in a Statues collection", async () => {
  const { owned, items, nameOf } = ownedOf(SectionUtil.STATUES);
  const statueOf = (item: MockItemRow) => mockStore.statues.find((statue) => statue.id === item.entryId);
  const item = items.find((candidate) => statueOf(candidate)?.makerId && statueOf(candidate)?.scaleId);
  const statue = item && statueOf(item);
  const maker = mockStore.makers.find((row) => row.id === statue?.makerId);
  const scale = mockStore.scales.find((row) => row.id === statue?.scaleId);

  if (!item || !maker || !scale) throw new Error('The mock seed has no Owned statue with a maker and a scale');

  renderRoutes(liveSectionRoutes, {
    initialEntries: [sectionRoutesPaths(SectionUtil.STATUES).collections.detail(String(owned.id))],
  });

  await screen.findByRole('button', { name: `Actions for ${nameOf(item)}` });
  const card = screen
    .getAllByRole('listitem')
    .find((listItem) => within(listItem).queryByRole('button', { name: `Actions for ${nameOf(item)}` }) !== null);

  expect(card).toHaveTextContent(`${maker.name} · ${scale.name}`);
});

it('shows a removed book again when Undo is pressed', async () => {
  const { owned, items, nameOf } = ownedOf(SectionUtil.BOOKS);
  const item = items[0];

  if (!item) throw new Error('The mock seed has no Owned book');

  const wishlist = mockStore.collections.find(
    (collection) => collection.section === SectionUtil.BOOKS && collection.name === WISHLIST_COLLECTION_NAME,
  );
  const id = Math.max(...mockStore.items.map((row) => row.id)) + 1;
  mockStore.items.push({ ...item, id, collectionId: wishlist?.id ?? 0, tagIds: [] });
  render(<Toaster />);
  renderRoutes(liveSectionRoutes, {
    initialEntries: [sectionRoutesPaths(SectionUtil.BOOKS).collections.detail(String(owned.id))],
  });

  const actionsName = `Actions for ${nameOf(item)}`;

  await userEvent.click(await screen.findByRole('button', { name: actionsName }));
  await userEvent.click(await screen.findByRole('menuitem', { name: 'Remove' }));
  await waitFor(() => expect(screen.queryByRole('button', { name: actionsName })).not.toBeInTheDocument());
  await userEvent.click(await screen.findByRole('button', { name: 'Undo' }));

  expect(await screen.findByRole('button', { name: actionsName })).toBeVisible();
});

it('offers no Number sort outside the Funko section', async () => {
  const { owned } = ownedOf(SectionUtil.LEGO);
  renderRoutes(liveSectionRoutes, {
    initialEntries: [sectionRoutesPaths(SectionUtil.LEGO).collections.detail(String(owned.id))],
  });

  await userEvent.click(await screen.findByRole('combobox', { name: 'Sort by' }));

  expect(await screen.findByRole('option', { name: 'Name' })).toBeVisible();
  expect(screen.queryByRole('option', { name: 'Number' })).not.toBeInTheDocument();
});

it('offers the Number sort in a Funko collection', async () => {
  const { owned } = ownedOf(SectionUtil.FUNKO);
  renderRoutes(liveSectionRoutes, { initialEntries: [FUNKO_SECTION_PATHS.collections.detail(String(owned.id))] });

  await userEvent.click(await screen.findByRole('combobox', { name: 'Sort by' }));

  expect(await screen.findByRole('option', { name: 'Number' })).toBeVisible();
});

// The names of a native select's options, in order.
function optionNames(select: HTMLElement): string[] {
  return within(select)
    .getAllByRole('option')
    .map((option) => option.textContent ?? '');
}

it("filters a Books collection by the Books section's conditions only", async () => {
  const { owned } = ownedOf(SectionUtil.BOOKS);
  renderRoutes(liveSectionRoutes, {
    initialEntries: [sectionRoutesPaths(SectionUtil.BOOKS).collections.detail(String(owned.id))],
  });

  await userEvent.click(await screen.findByRole('button', { name: 'Filters' }));

  expect(optionNames(await screen.findByRole('combobox', { name: 'Condition' }))).toEqual([
    'Any condition',
    'New',
    'Like new',
    'Good',
    'Worn',
  ]);
});

it("offers the Lego section's conditions when a set's copy is edited", async () => {
  const { owned, items, nameOf } = ownedOf(SectionUtil.LEGO);
  const item = items[0];

  if (!item) throw new Error('The mock seed has no Owned set');

  renderRoutes(liveSectionRoutes, {
    initialEntries: [sectionRoutesPaths(SectionUtil.LEGO).collections.detail(String(owned.id))],
  });

  await userEvent.click(await screen.findByRole('button', { name: `Actions for ${nameOf(item)}` }));
  await userEvent.click(await screen.findByRole('menuitem', { name: 'Edit' }));

  expect(optionNames(await screen.findByRole('combobox', { name: 'Condition' }))).toEqual([
    'Not set',
    'Sealed',
    'Complete',
    'Incomplete',
  ]);
});
