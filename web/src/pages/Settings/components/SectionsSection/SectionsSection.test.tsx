import { render, screen, userEvent, within } from '@test-utils';
import { SECTION_NAMES } from '@test-utils/sectionsOnScreen';
import SectionsSection from './SectionsSection';

// The rows are in this order: each row's switch, found by its name ("Show Funko"), is the next switch in the list.
function expectSectionOrder(names: readonly string[]) {
  const sectionList = screen.getByRole('list', { name: 'Sections' });
  const switchesByName = names.map((name) => within(sectionList).getByRole('switch', { name: `Show ${name}` }));

  expect(within(sectionList).getAllByRole('switch')).toEqual(switchesByName);
}

beforeEach(() => {
  window.localStorage.clear();
});

it('lists every section, shown, in the app’s order', () => {
  render(<SectionsSection />);

  expectSectionOrder(SECTION_NAMES);

  for (const name of SECTION_NAMES) {
    expect(screen.getByRole('switch', { name: `Show ${name}` })).toBeChecked();
  }
});

it('moves a section down and up with its buttons, keeping the focus on the pressed one', async () => {
  render(<SectionsSection />);

  await userEvent.click(screen.getByRole('button', { name: 'Move Funko down' }));

  expectSectionOrder(['Statues', 'Funko', 'Media', 'Games', 'Lego', 'Books']);
  expect(screen.getByRole('button', { name: 'Move Funko down' })).toHaveFocus();

  await userEvent.keyboard('{Enter}');
  await userEvent.click(screen.getByRole('button', { name: 'Move Books up' }));

  expectSectionOrder(['Statues', 'Media', 'Funko', 'Games', 'Books', 'Lego']);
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

  for (const name of ['Funko', 'Statues', 'Media', 'Games', 'Lego']) {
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

  expectSectionOrder(['Funko', 'Statues', 'Media', 'Lego', 'Games', 'Books']);
  expect(screen.getByRole('switch', { name: 'Show Media' })).not.toBeChecked();
});
