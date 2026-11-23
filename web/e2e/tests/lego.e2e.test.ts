import { expect, test } from '../fixtures/app.fixture';
import { SectionUtil } from '@app-types/utility';
import { ConfigurationsPage } from '../pages/ConfigurationsPage.page';
import { LegoPage } from '../pages/LegoPage.page';

test('adds a set with its theme, set number, pieces and year, then edits it', async ({ page }) => {
  const lego = new LegoPage(page);

  await lego.gotoAdd();
  await lego.add('Rivendell', 'Icons', { 'Set number': '10316', Pieces: '6167', Year: '2023' });

  await expect(lego.heading).toHaveText('Rivendell');
  await expect(lego.summary('Rivendell')).toContainText('10316');
  await expect(lego.summary('Rivendell')).toContainText('6,167 pieces');
  await expect(lego.summary('Rivendell')).toContainText('Icons');

  await lego.edit('Rivendell', { Pieces: '6181', Year: '2024' });

  await expect(lego.summary('Rivendell')).toContainText('6,181 pieces');
  await expect(lego.summary('Rivendell')).toContainText('2024');
});

test('refuses a set number another set has, naming it and linking to it', async ({ page }) => {
  const lego = new LegoPage(page);

  await lego.gotoAdd();
  await lego.add('Falcon again', 'Star Wars', { 'Set number': '75192' });

  await expect(lego.formError).toContainText('Another set already has the set number 75192');
  await lego.openExistingSet();
  await expect(lego.heading).toHaveText('Millennium Falcon');
});

test('filters the catalogue by theme and opens a set', async ({ page }) => {
  const lego = new LegoPage(page);

  await lego.gotoCatalogue();
  await expect(lego.grid.getByRole('link')).toHaveCount(3);

  await lego.filterBy('Theme', 'Botanicals');

  await expect(lego.grid.getByRole('link')).toHaveCount(1);
  await lego.openSet('Bonsai Tree');
  await expect(lego.heading).toHaveText('Bonsai Tree');
});

test('the Lego Configurations page holds its themes and adds one', async ({ page }) => {
  const configurations = new ConfigurationsPage(page);

  await configurations.goto(SectionUtil.LEGO);
  await expect(configurations.themes).toContainText('Star Wars');
  await expect(configurations.themes.getByRole('button', { name: /Delete Star Wars/ })).toHaveAttribute(
    'aria-disabled',
    'true',
  );

  await configurations.addTheme('Technic');
  await expect(configurations.themes).toContainText('Technic');
});
