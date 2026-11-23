import { expect, test } from '../fixtures/app.fixture';
import { SectionUtil } from '@app-types/utility';
import { ConfigurationsPage } from '../pages/ConfigurationsPage.page';
import { SectionPage } from '../pages/SectionPage.page';

// How many entries the mock seed holds in the section.
const SEED_STATUE_COUNT = 3;

test('adds a statue with its maker and scale, then edits it', async ({ page }) => {
  const statues = new SectionPage(page, SectionUtil.STATUES);

  await statues.gotoAdd();
  await statues.add('Thor Ragnarok', { picks: { Maker: 'Sideshow', Scale: '1:6' } });

  await expect(statues.heading).toHaveText('Thor Ragnarok');
  await expect(statues.summary('Thor Ragnarok')).toContainText('Sideshow');
  await expect(statues.summary('Thor Ragnarok')).toContainText('1:6');

  await statues.edit('Thor Ragnarok', { picks: { Maker: 'Prime 1 Studio', Category: 'Marvel' } });

  await expect(statues.summary('Thor Ragnarok')).toContainText('Prime 1 Studio');
  await expect(statues.summary('Thor Ragnarok')).toContainText('Marvel');
});

test('filters the catalogue by maker and opens a statue', async ({ page }) => {
  const statues = new SectionPage(page, SectionUtil.STATUES);

  await statues.gotoCatalogue();
  await expect(statues.grid.getByRole('link')).toHaveCount(SEED_STATUE_COUNT);

  await statues.filterBy('Maker', 'Iron Studios');

  await expect(statues.grid.getByRole('link')).toHaveCount(1);
  await statues.openEntry('Groot');
  await expect(statues.heading).toHaveText('Groot');
});

// Refusing to delete a value in use is covered in Configurations.test.tsx.
test('the Statues Configurations page adds and renames a maker', async ({ page }) => {
  const configurations = new ConfigurationsPage(page);

  await configurations.goto(SectionUtil.STATUES);
  await expect(configurations.makers).toContainText('Sideshow');
  await expect(configurations.scales).toContainText('1:4');
  await expect(configurations.makers.getByRole('button', { name: /Delete Sideshow/ })).toHaveAttribute(
    'aria-disabled',
    'true',
  );

  await configurations.addMaker('Hot Toy');
  await expect(configurations.makers).toContainText('Hot Toy');
  await configurations.renameValue(configurations.makers, 'Hot Toy', 'Hot Toys');
  await expect(configurations.makers).toContainText('Hot Toys');
});
