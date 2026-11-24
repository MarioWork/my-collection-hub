import { expect, test } from '../fixtures/app.fixture';
import { SectionUtil } from '@app-types/utility';
import { SECTION_ENTRY_LABELS } from '@utils/sectionUtils';
import { HomePage } from '../pages/HomePage.page';

// The mock seed's funkos: every one sits in one of the Funko collections.
const FUNKO_COUNT_IN_COLLECTIONS = '30';
// The same count for the other sections, by their card's name.
const SECTION_COUNT_IN_COLLECTIONS: Record<string, string> = { Statues: '38', Media: '38', Lego: '38', Books: '37' };

test('home shows a card per live section with its count from the stats endpoint, and no Add', async ({ page }) => {
  const home = new HomePage(page);

  await home.goto();

  await expect(page.getByRole('heading', { level: 1, name: 'Home' })).toBeVisible();
  await expect(home.sections.getByRole('article')).toHaveCount(5);
  for (const [section, count] of Object.entries(SECTION_COUNT_IN_COLLECTIONS)) {
    await expect(home.sectionCard(section)).toContainText(`In your collections${count}`);
  }
  await expect(home.sectionCard('Funko')).toContainText(`In your collections${FUNKO_COUNT_IN_COLLECTIONS}`);
  await expect(home.sectionCard('Funko')).toContainText(/Value.*€/);
  await expect(page.getByRole('heading', { name: 'Recently added' })).toBeVisible();
  await expect(page.getByRole('main').getByRole('link', { name: /^Add/ })).toHaveCount(0);
});

test('home searches every section and opens the Search page with the results', async ({ page }) => {
  const home = new HomePage(page);

  await home.goto();
  await home.searchEverySection('Vecna');

  await expect(page.getByRole('heading', { level: 1, name: 'Search' })).toBeVisible();
  await expect(page.getByRole('region', { name: 'Funkos' }).getByRole('link', { name: /^Vecna/ })).toBeVisible();
});

test('a section card opens the section’s own home, with its totals and Add', async ({ page }) => {
  const home = new HomePage(page);

  await home.goto();
  await home.openSection('Funko');

  await expect(page.getByRole('heading', { level: 1, name: 'Funko' })).toBeVisible();
  await expect(page.getByRole('region', { name: 'Overview' })).toContainText(`Funkos${FUNKO_COUNT_IN_COLLECTIONS}`);
  await expect(page.getByRole('link', { name: 'Add funko' })).toBeVisible();
});

// Every section besides Funko: its card's name, what its Overview counts, and its Add link.
type SectionCard = { name: string; entriesLabel: string; addLabel: string };

const SECTION_CARDS: SectionCard[] = [
  { name: 'Statues', entriesLabel: 'Statues', addLabel: 'Add statue' },
  { name: 'Media', entriesLabel: 'Titles', addLabel: 'Add title' },
  { name: 'Lego', entriesLabel: 'Sets', addLabel: 'Add set' },
  { name: 'Books', entriesLabel: 'Books', addLabel: 'Add book' },
];

for (const { name, entriesLabel, addLabel } of SECTION_CARDS) {
  test(`the ${name} card opens the ${name} home, with its own totals and ${addLabel}`, async ({ page }) => {
    const home = new HomePage(page);

    await home.goto();
    await home.openSection(name);

    await expect(page.getByRole('heading', { level: 1, name })).toBeVisible();
    await expect(page.getByRole('region', { name: 'Overview' })).toContainText(
      `${entriesLabel}${SECTION_COUNT_IN_COLLECTIONS[name]}`,
    );
    await expect(page.getByRole('link', { name: addLabel })).toBeVisible();
  });
}

// One seed entry per section besides Funko: what to type, and the entry it finds.
type SectionSearch = { section: SectionUtil; search: string; entryName: string };

const SECTION_SEARCHES: SectionSearch[] = [
  { section: SectionUtil.STATUES, search: 'groot', entryName: 'Groot' },
  { section: SectionUtil.MEDIA, search: 'abbey', entryName: 'Abbey Road' },
  { section: SectionUtil.LEGO, search: 'falcon', entryName: 'Millennium Falcon' },
  { section: SectionUtil.BOOKS, search: 'colour of magic', entryName: 'The Colour of Magic' },
];

for (const { section, search, entryName } of SECTION_SEARCHES) {
  const group = SECTION_ENTRY_LABELS[section];

  test(`home finds the ${group} too, each opening its own page`, async ({ page }) => {
    const home = new HomePage(page);

    await home.goto();
    await home.searchEverySection(search);

    await home.openSearchResult(group, new RegExp(entryName));

    await expect(page.getByRole('heading', { level: 1, name: entryName })).toBeVisible();
  });
}
