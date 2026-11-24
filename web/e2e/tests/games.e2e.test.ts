import { expect, test } from '../fixtures/app.fixture';
import { SectionUtil } from '@app-types/utility';
import { GAME_PAGE_SIZE } from '@utils/gameUtils';
import { ConfigurationsPage } from '../pages/ConfigurationsPage.page';
import { SectionPage } from '../pages/SectionPage.page';

// The seed holds a full page of games: the list opens on a full first page.
const FIRST_PAGE_COUNT = Number(GAME_PAGE_SIZE);

test('adds a game with its genre, platform, format and year, then edits it', async ({ page }) => {
  const games = new SectionPage(page, SectionUtil.GAMES);

  await games.gotoAdd();
  await games.add('Ratchet & Clank', {
    picks: { Genre: 'Platformer', Platform: 'PlayStation 5', Format: 'Disc' },
    texts: { Year: '2021' },
  });

  await expect(games.heading).toHaveText('Ratchet & Clank');
  await expect(games.summary('Ratchet & Clank')).toContainText('PlayStation 5');
  await expect(games.summary('Ratchet & Clank')).toContainText('2021');

  await games.edit('Ratchet & Clank', { picks: { Genre: 'Action', Format: 'Digital code' }, texts: { Year: '2022' } });

  await expect(games.summary('Ratchet & Clank')).toContainText('Action');
  await expect(games.summary('Ratchet & Clank')).toContainText('Digital code');
  await expect(games.summary('Ratchet & Clank')).toContainText('2022');
});

test('filters the games by platform and opens a game', async ({ page }) => {
  const games = new SectionPage(page, SectionUtil.GAMES);

  await games.gotoList();
  await expect(games.grid.getByRole('link')).toHaveCount(FIRST_PAGE_COUNT);

  await games.filterBy('Platform', 'Mega Drive');

  await expect(games.grid.getByRole('link')).toHaveCount(1);
  await games.openEntry('Sonic the Hedgehog');
  await expect(games.heading).toHaveText('Sonic the Hedgehog');
});

// Refusing to delete a value in use is covered in Configurations.test.tsx.
test('the Games Configurations page adds a genre, and adds and renames a platform', async ({ page }) => {
  const configurations = new ConfigurationsPage(page);

  await configurations.goto(SectionUtil.GAMES);
  await expect(configurations.genres).toContainText('RPG');
  await expect(configurations.platforms).toContainText('Switch');
  await expect(configurations.platforms.getByRole('button', { name: /Delete Switch/ })).toHaveAttribute(
    'aria-disabled',
    'true',
  );

  await configurations.addGenre('Rhythm');
  await expect(configurations.genres).toContainText('Rhythm');

  await configurations.addPlatform('Dreamcast');
  await expect(configurations.platforms).toContainText('Dreamcast');
  await configurations.renameValue(configurations.platforms, 'Dreamcast', 'Sega Dreamcast');
  await expect(configurations.platforms).toContainText('Sega Dreamcast');
});
