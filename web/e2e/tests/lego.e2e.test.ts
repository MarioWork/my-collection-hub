import { expect, test } from '../fixtures/app.fixture';
import { SectionUtil } from '@app-types/utility';
import { ConfigurationsPage } from '../pages/ConfigurationsPage.page';
import { SectionPage } from '../pages/SectionPage.page';

// How many entries the mock seed holds in the section.
const SEED_SET_COUNT = 4;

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
  await expect(lego.grid.getByRole('link')).toHaveCount(SEED_SET_COUNT);

  await lego.filterBy('Theme', 'Botanicals');

  await expect(lego.grid.getByRole('link')).toHaveCount(1);
  await lego.openEntry('Bonsai Tree');
  await expect(lego.heading).toHaveText('Bonsai Tree');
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
