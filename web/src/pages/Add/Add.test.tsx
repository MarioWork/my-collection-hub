import { renderRoutes, screen, userEvent, waitFor, within } from '@test-utils';
import { liveSectionRoutes } from '@application/routes/featureRoutes/sectionRoutes';
import { FUNKO_SECTION_PATHS } from '@application/routes/routesUtils';
import { SectionUtil } from '@app-types/utility';
import { mockStore } from '@mocks/mockStore';
import { rowNamed } from '@test-utils/mockRows';

const IMAGES_REQUIRED_MESSAGE = 'Add at least one image';
const PREVIEW_URL = 'blob:image-preview';

// The whole Funko section is mounted: creating a category or tag on the spot posts to its own list's action.
const renderAddForm = () => renderRoutes(liveSectionRoutes, { initialEntries: [FUNKO_SECTION_PATHS.ADD] });

it('creates a missing category from the + beside the dropdown and picks it', async () => {
  renderAddForm();

  await userEvent.click(await screen.findByRole('button', { name: 'New category' }));
  await userEvent.type(screen.getByRole('textbox', { name: 'New category' }), 'Pop! Rocks');
  await userEvent.click(screen.getByRole('button', { name: 'Create' }));

  const categorySelect = screen.getByRole('combobox', { name: 'Category' });

  await waitFor(() => expect(within(categorySelect).getByRole('option', { name: 'Pop! Rocks' })).toBeInTheDocument());
  await waitFor(() => expect(categorySelect).toHaveDisplayValue('Pop! Rocks'));
});

it('offers to create a tag no one has yet, and picks it once created', async () => {
  renderAddForm();

  const tagsInput = await screen.findByRole('combobox', { name: 'Tags' });

  await userEvent.type(tagsInput, 'Shelf 9');
  await userEvent.click(await screen.findByRole('option', { name: 'Create “Shelf 9”' }));

  await waitFor(() => expect(screen.getByRole('button', { name: 'Remove Shelf 9' })).toBeInTheDocument());
});

it('starts in the default collection, with one set of copy details for every collection', async () => {
  renderAddForm();

  const collections = await screen.findByRole('region', { name: 'Collections' });

  expect(within(collections).getByRole('button', { name: 'Remove Owned' })).toBeInTheDocument();
  expect(within(collections).getByRole('spinbutton', { name: 'Quantity' })).toHaveValue(1);
  expect(within(collections).getByRole('textbox', { name: 'Paid (EUR)' })).toBeVisible();
  expect(within(collections).queryByRole('article')).not.toBeInTheDocument();
});

it('starts in whichever collection the Configurations page made the default', async () => {
  const funkoCollections = mockStore.collections.filter((collection) => collection.section === SectionUtil.FUNKO);

  rowNamed(funkoCollections, 'Owned').isDefault = false;
  rowNamed(funkoCollections, 'Wishlist').isDefault = true;
  renderAddForm();

  const collections = await screen.findByRole('region', { name: 'Collections' });

  expect(within(collections).getByRole('button', { name: 'Remove Wishlist' })).toBeInTheDocument();
  expect(within(collections).queryByRole('button', { name: 'Remove Owned' })).not.toBeInTheDocument();
});

it('asks for a collection when Save is pressed with none picked', async () => {
  renderAddForm();

  const picker = await screen.findByRole('combobox', { name: 'Add to collections' });

  await userEvent.click(picker);
  await userEvent.keyboard('{Backspace}{Escape}');
  await userEvent.click(screen.getByRole('button', { name: 'Save funko' }));

  expect(await screen.findByText('Pick at least one collection')).toBeVisible();
  expect(picker).toHaveAttribute('aria-invalid', 'true');
});

it('shows a bad price under the copy details when Save is pressed', async () => {
  renderAddForm();

  const collections = await screen.findByRole('region', { name: 'Collections' });

  await userEvent.type(within(collections).getByRole('textbox', { name: 'Paid (EUR)' }), 'lots');
  await userEvent.click(screen.getByRole('button', { name: 'Save funko' }));

  expect(await within(collections).findByText('Use a number like 14.99')).toBeVisible();
});

it('asks for a series and ties the message to the series field when saving without one', async () => {
  renderAddForm();

  await userEvent.type(await screen.findByRole('textbox', { name: 'Name' }), 'No Series Pop');
  await userEvent.type(screen.getByRole('textbox', { name: 'Number' }), '3');
  await userEvent.selectOptions(screen.getByRole('combobox', { name: 'Category' }), 'Pop! Games');
  await userEvent.click(screen.getByRole('button', { name: 'Save funko' }));

  const seriesSelect = screen.getByRole('combobox', { name: 'Series' });

  await waitFor(() => expect(seriesSelect).toHaveAccessibleDescription(/Series is required/));
  expect(seriesSelect).toHaveAttribute('aria-invalid', 'true');
  expect(screen.queryByRole('region', { name: 'Saved' })).not.toBeInTheDocument();
});

it('ties a bad barcode message to the barcode field when Save is pressed', async () => {
  renderAddForm();

  const barcode = await screen.findByRole('textbox', { name: 'Barcode (optional)' });

  await userEvent.type(barcode, '12345');
  await userEvent.click(screen.getByRole('button', { name: 'Save funko' }));

  await waitFor(() => expect(barcode).toHaveAccessibleDescription('A barcode is 8 to 14 digits'));
  expect(barcode).toHaveAttribute('aria-invalid', 'true');
});

it('opens the camera dialog from the scan button, and says why when there is no camera', async () => {
  renderAddForm();

  await userEvent.click(await screen.findByRole('button', { name: 'Scan barcode' }));

  const dialog = await screen.findByRole('dialog', { name: 'Scan barcode' });

  // jsdom has no camera and is no secure page.
  expect(within(dialog).getByText(/The camera only works over HTTPS|No camera found/)).toBeVisible();
});

describe('saving without an image', () => {
  // jsdom has no object URLs; the picker makes one for each image's preview.
  beforeEach(() => {
    Object.assign(URL, { createObjectURL: vi.fn(() => PREVIEW_URL), revokeObjectURL: vi.fn() });
  });

  it('asks for an image, and drops the message once one is picked', async () => {
    renderAddForm();

    await userEvent.type(await screen.findByRole('textbox', { name: 'Name' }), 'No Image Pop');
    await userEvent.type(screen.getByRole('textbox', { name: 'Number' }), '2');
    await userEvent.selectOptions(screen.getByRole('combobox', { name: 'Category' }), 'Pop! Games');
    await userEvent.selectOptions(screen.getByRole('combobox', { name: 'Series' }), 'Super Mario');
    await userEvent.click(screen.getByRole('button', { name: 'Save funko' }));

    const imageInput = screen.getByLabelText('Image files');

    expect(await screen.findByText(IMAGES_REQUIRED_MESSAGE)).toBeVisible();
    expect(screen.getByRole('button', { name: 'Choose images' })).toHaveAccessibleDescription(IMAGES_REQUIRED_MESSAGE);
    expect(screen.queryByRole('region', { name: 'Saved' })).not.toBeInTheDocument();

    await userEvent.upload(imageInput, new File([new Uint8Array([1, 2, 3])], 'front.png', { type: 'image/png' }));

    await waitFor(() => expect(screen.queryByText(IMAGES_REQUIRED_MESSAGE)).not.toBeInTheDocument());
  });

  it('opens a picked image big when its thumbnail is clicked', async () => {
    renderAddForm();

    await userEvent.upload(
      await screen.findByLabelText('Image files'),
      new File([new Uint8Array([1, 2, 3])], 'front.png', { type: 'image/png' }),
    );
    await userEvent.click(screen.getByRole('button', { name: 'View front.png' }));

    expect(await screen.findByRole('dialog', { name: /Images to upload, image 1 of 1/ })).toBeVisible();
  });

  it('marks the first image as main and moves another to the front when its star is pressed', async () => {
    renderAddForm();

    await userEvent.upload(await screen.findByLabelText('Image files'), [
      new File([new Uint8Array([1])], 'front.png', { type: 'image/png' }),
      new File([new Uint8Array([2])], 'back.png', { type: 'image/png' }),
    ]);
    await userEvent.click(screen.getByRole('button', { name: 'Make back.png the main image' }));

    const [first] = within(screen.getByRole('list', { name: 'Images to upload' })).getAllByRole('listitem');

    expect(first).toHaveTextContent('Main');
    expect(within(first).getByRole('button', { name: 'View back.png' })).toBeVisible();
  });
});
