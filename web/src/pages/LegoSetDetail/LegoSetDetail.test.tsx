import { screen, userEvent, waitFor, within } from '@test-utils';
import { SectionUtil } from '@app-types/utility';
import { sectionRoutesPaths } from '@application/routes/routesUtils';
import { mockStore } from '@mocks/mockStore';
import { renderEntryDetail, rowNamed } from '@test-utils/sectionPage';

const SECTION = SectionUtil.LEGO;
const LEGO_PATHS = sectionRoutesPaths(SECTION);

const renderDetail = (name: string) => renderEntryDetail(SECTION, name);

it('exports the set as a spreadsheet, CSV or JSON from its Export menu', async () => {
  renderDetail('Bonsai Tree');

  await userEvent.click(await screen.findByRole('button', { name: 'Export Bonsai Tree' }));

  const entry = rowNamed(mockStore.legoSets, 'Bonsai Tree');

  expect(await screen.findByRole('menuitem', { name: /CSV/ })).toHaveAttribute(
    'href',
    expect.stringMatching(new RegExp(`/export/entries\\.csv\\?section=LEGO&entryId=${entry?.id}$`)),
  );
});

it('shows the set’s facts and the collections it is in', async () => {
  renderDetail('Millennium Falcon');

  expect(await screen.findByRole('heading', { level: 1, name: 'Millennium Falcon' })).toBeVisible();
  expect(screen.getByText('Star Wars')).toBeVisible();
  expect(screen.getByText('75192')).toBeVisible();
  expect(screen.getByText('7,541 pieces')).toBeVisible();
  expect(screen.getByText('2017')).toBeVisible();
  expect(within(screen.getByRole('region', { name: 'Collections' })).getByText('Owned')).toBeVisible();
});

it('edits the pieces and clears the year', async () => {
  renderDetail('Bonsai Tree');

  await userEvent.click(await screen.findByRole('link', { name: 'Edit Bonsai Tree' }));

  const dialog = await screen.findByRole('dialog', { name: 'Edit Bonsai Tree' });
  const pieces = within(dialog).getByRole('textbox', { name: 'Pieces' });

  await userEvent.clear(pieces);
  await userEvent.type(pieces, '880');
  await userEvent.clear(within(dialog).getByRole('textbox', { name: 'Year' }));
  await userEvent.click(within(dialog).getByRole('button', { name: 'Save' }));

  await waitFor(() => expect(screen.queryByRole('dialog', { name: 'Edit Bonsai Tree' })).not.toBeInTheDocument());
  expect(rowNamed(mockStore.legoSets, 'Bonsai Tree')).toMatchObject({
    pieceCount: 880,
    year: null,
  });
  expect(await screen.findByText('880 pieces')).toBeVisible();
});

it('keeps the edit open and says so when the set number belongs to another set', async () => {
  renderDetail('Bonsai Tree');

  await userEvent.click(await screen.findByRole('link', { name: 'Edit Bonsai Tree' }));

  const dialog = await screen.findByRole('dialog', { name: 'Edit Bonsai Tree' });
  const setNumber = within(dialog).getByRole('textbox', { name: 'Set number' });

  await userEvent.clear(setNumber);
  await userEvent.type(setNumber, '75192');
  await userEvent.click(within(dialog).getByRole('button', { name: 'Save' }));

  expect(await within(dialog).findByText(/Another set already has the set number 75192/)).toBeVisible();
  expect(within(dialog).getByRole('link', { name: 'Open it' })).toHaveAttribute(
    'href',
    LEGO_PATHS.entries.detail(String(rowNamed(mockStore.legoSets, 'Millennium Falcon').id)),
  );
  expect(rowNamed(mockStore.legoSets, 'Bonsai Tree')).toMatchObject({ setNumber: '10281' });
});

it('adds the set to its Wishlist with the heart toggle', async () => {
  renderDetail('Bonsai Tree');

  await userEvent.click(await screen.findByRole('button', { name: 'Wishlist' }));

  const collections = screen.getByRole('region', { name: 'Collections' });

  expect(await within(collections).findByText('Wishlist')).toBeVisible();
});

it('deletes a set, out of its collections too, then goes back to the list', async () => {
  renderDetail('Millennium Falcon');

  await userEvent.click(await screen.findByRole('button', { name: 'Delete Millennium Falcon' }));

  const dialog = await screen.findByRole('alertdialog', { name: 'Delete Millennium Falcon?' });

  await userEvent.click(within(dialog).getByRole('button', { name: 'Delete' }));

  expect(await screen.findByRole('heading', { level: 1, name: 'Sets' })).toBeVisible();
  expect(mockStore.legoSets.some((legoSet) => legoSet.name === 'Millennium Falcon')).toBe(false);
});
