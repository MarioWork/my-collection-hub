import { expect, test } from '../fixtures/app.fixture';
import { SectionUtil } from '@app-types/utility';
import { ConfigurationsPage } from '../pages/ConfigurationsPage.page';
import { SectionPage } from '../pages/SectionPage.page';

// How many entries the mock seed holds in the section.
const SEED_TITLE_COUNT = 4;

test('adds a game with its type, format, platform and year, then edits it', async ({ page }) => {
  const media = new SectionPage(page, SectionUtil.MEDIA);

  await media.gotoAdd();
  await media.add('Astro Bot', {
    picks: { 'Media type': 'Game', Format: 'Game disc', Platform: 'PlayStation 5' },
    texts: { Year: '2024' },
  });

  await expect(media.heading).toHaveText('Astro Bot');
  await expect(media.summary('Astro Bot')).toContainText('PlayStation 5');
  await expect(media.summary('Astro Bot')).toContainText('2024');

  await media.edit('Astro Bot', { picks: { Category: 'Adventure', Format: 'Cartridge' }, texts: { Year: '2025' } });

  await expect(media.summary('Astro Bot')).toContainText('Adventure');
  await expect(media.summary('Astro Bot')).toContainText('Cartridge');
  await expect(media.summary('Astro Bot')).toContainText('2025');
});

test('filters the catalogue by format and opens a title', async ({ page }) => {
  const media = new SectionPage(page, SectionUtil.MEDIA);

  await media.gotoCatalogue();
  await expect(media.grid.getByRole('link')).toHaveCount(SEED_TITLE_COUNT);

  await media.filterBy('Format', 'Vinyl');

  await expect(media.grid.getByRole('link')).toHaveCount(1);
  await media.openEntry('Abbey Road');
  await expect(media.heading).toHaveText('Abbey Road');
});

// Refusing to delete a value in use is covered in Configurations.test.tsx.
test('the Media Configurations page adds and renames a platform', async ({ page }) => {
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
});
