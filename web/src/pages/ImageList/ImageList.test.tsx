import { renderRoutes, screen, userEvent, within } from '@test-utils';
import { imageRoutes } from '@application/routes/featureRoutes/imageRoutes';
import { IMAGE_ROUTES_PATHS } from '@application/routes/routesUtils';
import { ImageViewUtil, SectionUtil } from '@app-types/utility';
import { ImageApiSearchFields } from '@services/imageService/imageService';
import { IMAGE_VIEW_STORAGE_KEY } from '@utils/layoutUtils';
import { saveShownSections } from '@test-utils/sectionPreferences';

const renderPage = () => renderRoutes(imageRoutes, { initialEntries: [IMAGE_ROUTES_PATHS.BASE] });

afterEach(() => {
  window.localStorage.clear();
});

it('opens grouped by entry when no view was saved', async () => {
  renderPage();

  expect(await screen.findByRole('button', { name: 'View: Group by entry' })).toBeVisible();
});

it('opens in the view saved on this device when the URL names none', async () => {
  window.localStorage.setItem(IMAGE_VIEW_STORAGE_KEY, ImageViewUtil.IMAGES);
  renderPage();

  expect(await screen.findByRole('button', { name: 'View: All images' })).toBeVisible();
});

it('saves a view picked on the page as this device’s default', async () => {
  renderPage();

  await userEvent.click(await screen.findByRole('button', { name: 'View: Group by entry' }));
  await userEvent.click(await screen.findByRole('menuitemradio', { name: /All images/ }));

  expect(window.localStorage.getItem(IMAGE_VIEW_STORAGE_KEY)).toBe(ImageViewUtil.IMAGES);
});

it("names a group by its entry and its section's code: a funko's number, a set's number", async () => {
  renderPage();

  expect(await screen.findByRole('button', { name: 'Titanic · Set 10294-1', expanded: false })).toBeVisible();
  expect(screen.getByRole('button', { name: 'Spider-Man #03', expanded: false })).toBeVisible();
  expect(screen.queryByRole('button', { name: /#$/ })).not.toBeInTheDocument();
});

it("keeps one section's images with the Section filter", async () => {
  renderPage();

  await screen.findByRole('button', { name: 'Spider-Man #03', expanded: false });
  await userEvent.click(screen.getByRole('button', { name: 'Filters' }));
  await userEvent.selectOptions(screen.getByRole('combobox', { name: 'Section' }), 'Lego');
  await userEvent.keyboard('{Escape}');

  expect(await screen.findByRole('button', { name: 'Remove filter Section: Lego' })).toBeVisible();
  expect(await screen.findByRole('button', { name: 'Titanic · Set 10294-1', expanded: false })).toBeVisible();
  expect(screen.queryByRole('button', { name: 'Spider-Man #03', expanded: false })).not.toBeInTheDocument();
});

it('offers the sections shown in Settings in the Section filter, in their order', async () => {
  saveShownSections(
    [SectionUtil.LEGO, SectionUtil.FUNKO],
    [SectionUtil.STATUES, SectionUtil.MEDIA, SectionUtil.GAMES, SectionUtil.BOOKS],
  );
  renderPage();

  await screen.findByRole('button', { name: 'Spider-Man #03', expanded: false });
  await userEvent.click(screen.getByRole('button', { name: 'Filters' }));

  const sectionFilter = screen.getByRole('combobox', { name: 'Section' });
  const expectedOptions = ['Any section', 'Lego', 'Funko'].map((name) =>
    within(sectionFilter).getByRole('option', { name }),
  );

  expect(within(sectionFilter).getAllByRole('option')).toEqual(expectedOptions);
});

it('counts one matching group in the singular, in the header and under the list', async () => {
  renderRoutes(imageRoutes, {
    initialEntries: [`${IMAGE_ROUTES_PATHS.BASE}?${ImageApiSearchFields.QUERY}=Titanic`],
  });

  expect(await screen.findByText('1 matching group, one per entry')).toBeVisible();
  expect(screen.getByText('All 1 group')).toBeVisible();
});

it('shows the upload time in the preview', async () => {
  window.localStorage.setItem(IMAGE_VIEW_STORAGE_KEY, ImageViewUtil.IMAGES);
  renderPage();

  const [firstPreview] = await screen.findAllByRole('button', { name: /^Preview / });

  if (!firstPreview) throw new Error('The page shows no image to preview');

  await userEvent.click(firstPreview);

  expect(await screen.findByText(/^Uploaded on /)).toBeVisible();
});
