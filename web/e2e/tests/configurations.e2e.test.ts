import { expect, test } from '../fixtures/app.fixture';
import { ConfigurationsPage } from '../pages/ConfigurationsPage.page';

test('the Funko Configurations page lists the categories and series, and adds a series', async ({ page }) => {
  const configurations = new ConfigurationsPage(page);

  await configurations.goto();

  await expect(page.getByRole('heading', { level: 1, name: 'Configurations' })).toBeVisible();
  await expect(configurations.categories).toContainText('Pop! Marvel');
  await expect(configurations.series).toContainText('Stranger Things');

  await configurations.addSeries('Andor');

  await expect(configurations.series).toContainText('Andor');
});
