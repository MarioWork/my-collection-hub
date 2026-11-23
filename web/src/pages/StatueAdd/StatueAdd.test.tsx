import { renderRoutes, screen, userEvent, within } from '@test-utils';
import { SectionUtil } from '@app-types/utility';
import { liveSectionRoutes } from '@application/routes/featureRoutes/sectionRoutes';
import { sectionRoutesPaths } from '@application/routes/routesUtils';
import { mockStore } from '@mocks/mockStore';

const STATUES_PATHS = sectionRoutesPaths(SectionUtil.STATUES);

const renderAdd = () => renderRoutes(liveSectionRoutes, { initialEntries: [STATUES_PATHS.ADD] });

it('adds a statue with its maker and scale, files it in Owned and opens its page', async () => {
  renderAdd();

  await userEvent.type(await screen.findByRole('textbox', { name: 'Name' }), 'Thor Ragnarok');
  await userEvent.selectOptions(screen.getByRole('combobox', { name: 'Maker' }), 'Sideshow');
  await userEvent.selectOptions(screen.getByRole('combobox', { name: 'Scale' }), '1:6');

  expect(screen.getByRole('checkbox', { name: 'Owned' })).toBeChecked();

  await userEvent.click(screen.getByRole('button', { name: 'Save statue' }));

  expect(await screen.findByRole('heading', { level: 1, name: 'Thor Ragnarok' })).toBeVisible();
  const created = mockStore.statues.find((statue) => statue.name === 'Thor Ragnarok');

  expect(created).toMatchObject({ categoryId: null });
  expect(mockStore.items.some((item) => item.entryId === created?.id)).toBe(true);
  expect(screen.getByText('Sideshow')).toBeVisible();
  expect(within(screen.getByRole('region', { name: 'Collections' })).getByText('Owned')).toBeVisible();
});

it('needs only a name, and says so when it is missing', async () => {
  renderAdd();

  await userEvent.click(await screen.findByRole('button', { name: 'Save statue' }));

  expect(await screen.findByText('Name is required')).toBeVisible();
  expect(screen.getByRole('textbox', { name: 'Name' })).toHaveAttribute('aria-invalid', 'true');
});

it('leaves the statue out of every collection when the boxes are unticked', async () => {
  renderAdd();

  await userEvent.type(await screen.findByRole('textbox', { name: 'Name' }), 'Loki');
  await userEvent.click(screen.getByRole('checkbox', { name: 'Owned' }));
  await userEvent.click(screen.getByRole('button', { name: 'Save statue' }));

  expect(await screen.findByRole('heading', { level: 1, name: 'Loki' })).toBeVisible();
  expect(screen.getByText(/Not in any collection yet/)).toBeVisible();
});
