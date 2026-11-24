import { expect, test } from '../fixtures/app.fixture';
import { SectionUtil } from '@app-types/utility';
import { sectionRoutesPaths } from '@application/routes/routesUtils';
import { AppShellPage } from '../pages/AppShellPage.page';

const LEGO_PATHS = sectionRoutesPaths(SectionUtil.LEGO);

test('the phone bottom bar follows the section on screen and keeps it on Home', async ({ page, isMobile }) => {
  test.skip(!isMobile, 'The bottom bar is the phone layout only.');

  const shell = new AppShellPage(page);

  await shell.goto();
  await expect(shell.bottomBarTab('Funkos')).toBeVisible();

  await shell.gotoPath(LEGO_PATHS.HOME);
  await expect(page.getByRole('heading', { level: 1, name: 'Lego' })).toBeVisible();
  await expect(shell.bottomBarTab('Sets')).toHaveAttribute('href', LEGO_PATHS.entries.BASE);
  await expect(shell.bottomBarTab('Collections')).toHaveAttribute('href', LEGO_PATHS.collections.BASE);

  await shell.openBottomBarTab('Home');

  await expect(page.getByRole('heading', { level: 1, name: 'Home' })).toBeVisible();
  await expect(shell.bottomBarTab('Sets')).toBeVisible();
});
