import { render, screen, userEvent, within } from '@test-utils';
import { SECTION_NAMES } from '@test-utils/sectionsOnScreen';
import SectionsSection from './SectionsSection';

// Each row's switch is named after its section: "Show Funko".
const sectionNamesInOrder = () =>
  within(screen.getByRole('list', { name: 'Sections' }))
    .getAllByRole('switch')
    .map((sectionSwitch) => sectionSwitch.getAttribute('aria-label')?.replace('Show ', ''));

beforeEach(() => {
  window.localStorage.clear();
});

it('lists every section, shown, in the app’s order', () => {
  render(<SectionsSection />);

  expect(sectionNamesInOrder()).toEqual(SECTION_NAMES);

  for (const name of SECTION_NAMES) {
    expect(screen.getByRole('switch', { name: `Show ${name}` })).toBeChecked();
  }
});

it('moves a section down and up with its buttons, keeping the focus on the pressed one', async () => {
  render(<SectionsSection />);

  await userEvent.click(screen.getByRole('button', { name: 'Move Funko down' }));

  expect(sectionNamesInOrder()).toEqual(['Statues', 'Funko', 'Media', 'Lego', 'Books']);
  expect(screen.getByRole('button', { name: 'Move Funko down' })).toHaveFocus();

  await userEvent.keyboard('{Enter}');
  await userEvent.click(screen.getByRole('button', { name: 'Move Books up' }));

  expect(sectionNamesInOrder()).toEqual(['Statues', 'Media', 'Funko', 'Books', 'Lego']);
  expect(screen.getByRole('button', { name: 'Move Books up' })).toHaveFocus();
});

it('cannot move the first section up or the last one down', () => {
  render(<SectionsSection />);

  // Disabled but still focusable, so the reason can be read: Base UI marks it aria-disabled.
  expect(screen.getByRole('button', { name: 'Move Funko up' })).toHaveAttribute('aria-disabled', 'true');
  expect(screen.getByRole('button', { name: 'Move Books down' })).toHaveAttribute('aria-disabled', 'true');
});

it('hides a section, and keeps the last shown one on, saying why', async () => {
  render(<SectionsSection />);

  for (const name of ['Funko', 'Statues', 'Media', 'Lego']) {
    await userEvent.click(screen.getByRole('switch', { name: `Show ${name}` }));
  }

  expect(screen.getByRole('switch', { name: 'Show Funko' })).not.toBeChecked();

  const lastShown = screen.getByRole('switch', { name: 'Show Books' });

  expect(lastShown).toBeChecked();
  expect(lastShown).toHaveAttribute('aria-disabled', 'true');
  expect(lastShown).toHaveAccessibleDescription('At least one section stays shown.');
});

it('remembers the choice on this device', async () => {
  const { unmount } = render(<SectionsSection />);

  await userEvent.click(screen.getByRole('switch', { name: 'Show Media' }));
  await userEvent.click(screen.getByRole('button', { name: 'Move Lego up' }));
  unmount();
  render(<SectionsSection />);

  expect(sectionNamesInOrder()).toEqual(['Funko', 'Statues', 'Lego', 'Media', 'Books']);
  expect(screen.getByRole('switch', { name: 'Show Media' })).not.toBeChecked();
});
