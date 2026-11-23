import { expect, test } from '../fixtures/app.fixture';
import { SectionUtil } from '@app-types/utility';
import { mockStore } from '@mocks/mockStore';
import { ConfigurationsPage } from '../pages/ConfigurationsPage.page';
import { MediaPage } from '../pages/MediaPage.page';

test('adds a game with its type, format, platform and year, then edits it', async ({ page }) => {
  const media = new MediaPage(page);

  await media.gotoAdd();
  await media.add('Astro Bot', {
    picks: { 'Media type': 'Game', Format: 'Game disc', Platform: 'PlayStation 5' },
    year: '2024',
  });

  await expect(media.heading).toHaveText('Astro Bot');
  await expect(media.summary('Astro Bot')).toContainText('PlayStation 5');
  await expect(media.summary('Astro Bot')).toContainText('2024');

  await media.edit('Astro Bot', { picks: { Category: 'Adventure', Format: 'Cartridge' }, year: '2025' });

  await expect(media.summary('Astro Bot')).toContainText('Adventure');
  await expect(media.summary('Astro Bot')).toContainText('Cartridge');
  await expect(media.summary('Astro Bot')).toContainText('2025');
});

test('filters the catalogue by format and opens a title', async ({ page }) => {
  const media = new MediaPage(page);

  await media.gotoCatalogue();
  await expect(media.grid.getByRole('link')).toHaveCount(3);

  await media.filterBy('Format', 'Vinyl');

  await expect(media.grid.getByRole('link')).toHaveCount(1);
  await media.openTitle('Abbey Road');
  await expect(media.heading).toHaveText('Abbey Road');
});

test('the Media Configurations page adds and renames a platform, and refuses, in words, to delete one in use', async ({
  page,
}) => {
  const configurations = new ConfigurationsPage(page);

  await configurations.goto(SectionUtil.MEDIA);
  await expect(configurations.platforms).toContainText('Switch');
  await expect(configurations.platforms.getByRole('button', { name: /Delete Switch/ })).toHaveAttribute(
    'aria-disabled',
    'true',
  );

  await configurations.addPlatform('Xbox');
  await expect(configurations.platforms).toContainText('Xbox');
  await configurations.renameValue(configurations.platforms, 'Xbox', 'Xbox Series X');
  await expect(configurations.platforms).toContainText('Xbox Series X');

  // A title starts using it while the page still shows it unused (another tab, say).
  const xbox = mockStore.platforms.find((platform) => platform.name === 'Xbox Series X');
  const alien = mockStore.mediaTitles.find((title) => title.name === 'Alien');

  if (!alien || !xbox) throw new Error('The seed’s Alien or the new platform is missing');

  alien.platformId = xbox.id;

  await configurations.deleteValue(configurations.platforms, 'Xbox Series X');

  await expect(configurations.platforms).toContainText(
    'Titles still use this platform. Move them to another platform first',
  );
});
