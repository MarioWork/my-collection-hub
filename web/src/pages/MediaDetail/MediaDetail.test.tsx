import { renderRoutes, screen, userEvent, waitFor, within } from '@test-utils';
import { SectionUtil } from '@app-types/utility';
import { liveSectionRoutes } from '@application/routes/featureRoutes/sectionRoutes';
import { sectionRoutesPaths } from '@application/routes/routesUtils';
import { mockStore } from '@mocks/mockStore';

const MEDIA_PATHS = sectionRoutesPaths(SectionUtil.MEDIA);

function titleId(name: string): string {
  return String(mockStore.mediaTitles.find((title) => title.name === name)?.id);
}

const renderDetail = (name: string) =>
  renderRoutes(liveSectionRoutes, { initialEntries: [MEDIA_PATHS.catalogue.detail(titleId(name))] });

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
  expect(mockStore.mediaTitles.find((title) => title.name === 'Abbey Road')).toMatchObject({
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

it('deletes a title in a collection only once the box is ticked, then goes back to the list', async () => {
  renderDetail('Alien');

  await userEvent.click(await screen.findByRole('button', { name: 'Delete Alien' }));

  const dialog = await screen.findByRole('alertdialog', { name: 'Delete Alien?' });

  await userEvent.click(within(dialog).getByRole('checkbox', { name: /Also remove it from Owned/ }));
  await userEvent.click(within(dialog).getByRole('button', { name: 'Delete' }));

  expect(await screen.findByRole('heading', { level: 1, name: 'Titles' })).toBeVisible();
  expect(mockStore.mediaTitles.some((title) => title.name === 'Alien')).toBe(false);
});
