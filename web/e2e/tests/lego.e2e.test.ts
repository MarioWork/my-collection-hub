import { expect, test } from '../fixtures/app.fixture';
import { SectionUtil } from '@app-types/utility';
import { LEGO_SET_PAGE_SIZE } from '@utils/legoSetUtils';
import { ConfigurationsPage } from '../pages/ConfigurationsPage.page';
import { SectionPage } from '../pages/SectionPage.page';

// The seed holds more than a page of sets: the catalogue opens on a full first page.
const FIRST_PAGE_COUNT = Number(LEGO_SET_PAGE_SIZE);
// The seed's City sets: Fire Station and Police Station.
const CITY_SET_COUNT = 2;

test('adds a set with its theme, set number, pieces and year, then edits it', async ({ page }) => {
  const lego = new SectionPage(page, SectionUtil.LEGO);

  await lego.gotoAdd();
  await lego.add('Rivendell', {
    picks: { Theme: 'Icons' },
    texts: { 'Set number': '10316', Pieces: '6167', Year: '2023' },
  });

  await expect(lego.heading).toHaveText('Rivendell');
  await expect(lego.summary('Rivendell')).toContainText('10316');
  await expect(lego.summary('Rivendell')).toContainText('6,167 pieces');
  await expect(lego.summary('Rivendell')).toContainText('Icons');

  await lego.edit('Rivendell', { texts: { Pieces: '6181', Year: '2024' } });

  await expect(lego.summary('Rivendell')).toContainText('6,181 pieces');
  await expect(lego.summary('Rivendell')).toContainText('2024');
});

test('filters the catalogue by theme and opens a set', async ({ page }) => {
  const lego = new SectionPage(page, SectionUtil.LEGO);

  await lego.gotoCatalogue();
  await expect(lego.grid.getByRole('link')).toHaveCount(FIRST_PAGE_COUNT);

  await lego.filterBy('Theme', 'City');

  await expect(lego.grid.getByRole('link')).toHaveCount(CITY_SET_COUNT);
  await lego.openEntry('Fire Station');
  await expect(lego.heading).toHaveText('Fire Station');
});

// Refusing to delete a theme in use is covered in Configurations.test.tsx.
test('the Lego Configurations page holds its themes, and adds and renames one', async ({ page }) => {
  const configurations = new ConfigurationsPage(page);

  await configurations.goto(SectionUtil.LEGO);
  await expect(configurations.themes).toContainText('Star Wars');
  await expect(configurations.themes.getByRole('button', { name: /Delete Star Wars/ })).toHaveAttribute(
    'aria-disabled',
    'true',
  );

  await configurations.addTheme('Tecnic');
  await expect(configurations.themes).toContainText('Tecnic');
  await configurations.renameValue(configurations.themes, 'Tecnic', 'Technic');
  await expect(configurations.themes).toContainText('Technic');
});
