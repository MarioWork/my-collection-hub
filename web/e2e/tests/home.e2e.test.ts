import { expect, test } from '../fixtures/app.fixture';
import { HomePage } from '../pages/HomePage.page';

// The mock seed's funkos that sit in one of the Funko collections (the catalogue has 30).
const FUNKO_COUNT_IN_COLLECTIONS = '20';

test('home shows a card per live section with its count from the stats endpoint, and no Add', async ({ page }) => {
  const home = new HomePage(page);

  await home.goto();

  await expect(page.getByRole('heading', { level: 1, name: 'Home' })).toBeVisible();
  await expect(home.sections.getByRole('article')).toHaveCount(5);
  await expect(home.sectionCard('Statues')).toContainText('In your collections1');
  await expect(home.sectionCard('Media')).toContainText('In your collections1');
  await expect(home.sectionCard('Lego')).toContainText('In your collections1');
  await expect(home.sectionCard('Books')).toContainText('In your collections1');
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

test('home finds the statues too, each opening its own page', async ({ page }) => {
  const home = new HomePage(page);

  await home.goto();
  await home.searchEverySection('groot');

  await home.openSearchResult('Statues', /Groot/);

  await expect(page.getByRole('heading', { level: 1, name: 'Groot' })).toBeVisible();
});

test('home finds the Media titles too, each opening its own page', async ({ page }) => {
  const home = new HomePage(page);

  await home.goto();
  await home.searchEverySection('abbey');

  await home.openSearchResult('Titles', /Abbey Road/);

  await expect(page.getByRole('heading', { level: 1, name: 'Abbey Road' })).toBeVisible();
});

test('home finds the Lego sets too, each opening its own page', async ({ page }) => {
  const home = new HomePage(page);

  await home.goto();
  await home.searchEverySection('falcon');

  await home.openSearchResult('Sets', /Millennium Falcon/);

  await expect(page.getByRole('heading', { level: 1, name: 'Millennium Falcon' })).toBeVisible();
});
