import { expect, test } from '../fixtures/app.fixture';
import { SectionUtil } from '@app-types/utility';
import { MEDIA_PAGE_SIZE } from '@utils/mediaUtils';
import { ConfigurationsPage } from '../pages/ConfigurationsPage.page';
import { SectionPage } from '../pages/SectionPage.page';

// The seed holds more than a page of titles: the list opens on a full first page.
const FIRST_PAGE_COUNT = Number(MEDIA_PAGE_SIZE);

test('adds a title with its type, format and year, then edits it', async ({ page }) => {
  const media = new SectionPage(page, SectionUtil.MEDIA);

  await media.gotoAdd();
  await media.add('Arrival', {
    picks: { 'Media type': 'Movie', Format: 'Blu-ray' },
    texts: { Year: '2016' },
  });

  await expect(media.heading).toHaveText('Arrival');
  await expect(media.summary('Arrival')).toContainText('Blu-ray');
  await expect(media.summary('Arrival')).toContainText('2016');

  await media.edit('Arrival', { picks: { Category: 'Sci-fi', Format: '4K' }, texts: { Year: '2017' } });

  await expect(media.summary('Arrival')).toContainText('Sci-fi');
  await expect(media.summary('Arrival')).toContainText('4K');
  await expect(media.summary('Arrival')).toContainText('2017');
});

test('filters the titles by format and opens a title', async ({ page }) => {
  const media = new SectionPage(page, SectionUtil.MEDIA);

  await media.gotoList();
  await expect(media.grid.getByRole('link')).toHaveCount(FIRST_PAGE_COUNT);

  await media.filterBy('Format', 'CD');

  await expect(media.grid.getByRole('link')).toHaveCount(2);
  await media.openEntry('Nevermind');
  await expect(media.heading).toHaveText('Nevermind');
});

// Refusing to delete a value in use is covered in Configurations.test.tsx.
test('the Media Configurations page holds its categories and no platforms', async ({ page }) => {
  const configurations = new ConfigurationsPage(page);

  await configurations.goto(SectionUtil.MEDIA);
  await expect(configurations.categories).toContainText('Sci-fi');
  await expect(configurations.platforms).toHaveCount(0);
});
