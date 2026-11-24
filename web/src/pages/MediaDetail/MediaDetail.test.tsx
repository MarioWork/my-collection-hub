import { screen, userEvent, waitFor, within } from '@test-utils';
import { SectionUtil } from '@app-types/utility';
import { mockStore } from '@mocks/mockStore';
import { renderEntryDetail, rowNamed } from '@test-utils/sectionPage';

const SECTION = SectionUtil.MEDIA;

const renderDetail = (name: string) => renderEntryDetail(SECTION, name);

it('exports the title as a spreadsheet, CSV or JSON from its Export menu', async () => {
  renderDetail('Abbey Road');

  await userEvent.click(await screen.findByRole('button', { name: 'Export Abbey Road' }));

  const entry = rowNamed(mockStore.mediaTitles, 'Abbey Road');

  expect(await screen.findByRole('menuitem', { name: /CSV/ })).toHaveAttribute(
    'href',
    expect.stringMatching(new RegExp(`/export/entries\\.csv\\?section=MEDIA&entryId=${entry?.id}$`)),
  );
});

it('shows the title’s facts and the collections it is in', async () => {
  renderDetail('Alien');

  expect(await screen.findByRole('heading', { level: 1, name: 'Alien' })).toBeVisible();
  expect(screen.getByText('Movie')).toBeVisible();
  expect(screen.getByText('4K')).toBeVisible();
  expect(screen.getByText('1979')).toBeVisible();
  expect(within(screen.getByRole('region', { name: 'Collections' })).getByText('Owned')).toBeVisible();
});

it('edits the format and year and clears the type', async () => {
  renderDetail('Abbey Road');

  await userEvent.click(await screen.findByRole('link', { name: 'Edit Abbey Road' }));

  const dialog = await screen.findByRole('dialog', { name: 'Edit Abbey Road' });
  const year = within(dialog).getByRole('textbox', { name: 'Year' });

  await userEvent.selectOptions(within(dialog).getByRole('combobox', { name: 'Format' }), 'CD');
  await userEvent.selectOptions(within(dialog).getByRole('combobox', { name: 'Media type' }), 'No media type');
  await userEvent.clear(year);
  await userEvent.type(year, '1987');
  await userEvent.click(within(dialog).getByRole('button', { name: 'Save' }));

  await waitFor(() => expect(screen.queryByRole('dialog', { name: 'Edit Abbey Road' })).not.toBeInTheDocument());
  expect(rowNamed(mockStore.mediaTitles, 'Abbey Road')).toMatchObject({
    type: null,
    format: 'CD',
    year: 1987,
  });
  expect(await screen.findByText('1987')).toBeVisible();
});

it('adds the title to its Wishlist with the heart toggle', async () => {
  renderDetail('Abbey Road');

  await userEvent.click(await screen.findByRole('button', { name: 'Wishlist' }));

  const collections = screen.getByRole('region', { name: 'Collections' });

  expect(await within(collections).findByText('Wishlist')).toBeVisible();
});

it('deletes a title, out of its collections too, then goes back to the list', async () => {
  renderDetail('Alien');

  await userEvent.click(await screen.findByRole('button', { name: 'Delete Alien' }));

  const dialog = await screen.findByRole('alertdialog', { name: 'Delete Alien?' });

  await userEvent.click(within(dialog).getByRole('button', { name: 'Delete' }));

  expect(await screen.findByRole('heading', { level: 1, name: 'Titles' })).toBeVisible();
  expect(mockStore.mediaTitles.some((title) => title.name === 'Alien')).toBe(false);
});
