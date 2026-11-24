import { SectionUtil } from '@app-types/utility';
import { sectionRoutesPaths } from '@application/routes/routesUtils';
import { expect, test } from '../fixtures/app.fixture';
import { HomePage } from '../pages/HomePage.page';
import { NavigationPage } from '../pages/NavigationPage.page';
import { SettingsPage } from '../pages/SettingsPage.page';

const SETTINGS_ORDER_AFTER = ['Books', 'Funko', 'Statues', 'Media', 'Games', 'Lego'];
const SHOWN_AFTER = ['Books', 'Funko', 'Media', 'Games', 'Lego'];

test('Settings hides a section and reorders the rest, everywhere sections are listed', async ({ page }) => {
  const settings = new SettingsPage(page);
  const navigation = new NavigationPage(page);
  const home = new HomePage(page);

  await settings.goto();
  await settings.toggleSection('Statues');
  await settings.moveSectionWithKeyboard('Books', 'up', SETTINGS_ORDER_AFTER.length - 1);

  await expect(settings.moveButton('Books', 'up')).toBeFocused();
  await expect(settings.sectionSwitch('Statues')).not.toBeChecked();
  for (const [index, section] of SETTINGS_ORDER_AFTER.entries()) {
    await expect(settings.sectionSwitches.nth(index)).toHaveAccessibleName(`Show ${section}`);
  }

  await home.goto();
  await expect(home.sectionCards).toHaveCount(SHOWN_AFTER.length);
  for (const [index, section] of SHOWN_AFTER.entries()) {
    await expect(home.sectionCards.nth(index)).toHaveAccessibleName(section);
  }

  await navigation.open();
  await expect(navigation.sectionToggles).toHaveText(SHOWN_AFTER);

  // Hidden, not gone: its pages stay at their address.
  await navigation.goto(sectionRoutesPaths(SectionUtil.STATUES).HOME);
  await expect(home.heading('Statues')).toBeVisible();
});
