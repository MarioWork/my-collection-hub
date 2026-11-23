import { expect, test } from '../fixtures/app.fixture';
import { SectionUtil } from '@app-types/utility';
import { mockStore } from '@mocks/mockStore';
import { ConfigurationsPage } from '../pages/ConfigurationsPage.page';
import { StatuesPage } from '../pages/StatuesPage.page';

test('adds a statue with its maker and scale, then edits it', async ({ page }) => {
  const statues = new StatuesPage(page);

  await statues.gotoAdd();
  await statues.add('Thor Ragnarok', { Maker: 'Sideshow', Scale: '1:6' });

  await expect(statues.heading).toHaveText('Thor Ragnarok');
  await expect(statues.summary('Thor Ragnarok')).toContainText('Sideshow');
  await expect(statues.summary('Thor Ragnarok')).toContainText('1:6');

  await statues.edit('Thor Ragnarok', { Maker: 'Prime 1 Studio', Category: 'Marvel' });

  await expect(statues.summary('Thor Ragnarok')).toContainText('Prime 1 Studio');
  await expect(statues.summary('Thor Ragnarok')).toContainText('Marvel');
});

test('filters the catalogue by maker and opens a statue', async ({ page }) => {
  const statues = new StatuesPage(page);

  await statues.gotoCatalogue();
  await expect(statues.grid.getByRole('link')).toHaveCount(3);

  await statues.filterBy('Maker', 'Iron Studios');

  await expect(statues.grid.getByRole('link')).toHaveCount(1);
  await statues.openStatue('Groot');
  await expect(statues.heading).toHaveText('Groot');
});

test('the Statues Configurations page adds and renames a maker, and refuses, in words, to delete one in use', async ({
  page,
}) => {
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

  // A statue starts using it while the page still shows it unused (another tab, say).
  const hotToys = mockStore.makers.find((maker) => maker.name === 'Hot Toys');
  const groot = mockStore.statues.find((statue) => statue.name === 'Groot');

  if (groot && hotToys) groot.makerId = hotToys.id;

  await configurations.deleteValue(configurations.makers, 'Hot Toys');

  await expect(configurations.makers).toContainText('Statues still use this maker. Move them to another maker first');
});
