import { BASE_ROUTES_PATHS, FUNKO_SECTION_PATHS } from '../../src/application/routes/routesUtils';
import { expect, test } from '../fixtures/app.fixture';
import { NavigationPage } from '../pages/NavigationPage.page';
import { SettingsPage } from '../pages/SettingsPage.page';

const SECTIONS = ['Funko', 'Statues', 'Books', 'Media', 'Lego'];
// A narrow and a wide computer window; the phone project keeps its own width.
const DESKTOP_WIDTHS = [1024, 1920];

test('the navigation never scrolls sideways, with every section open', async ({ page, isMobile }) => {
  const navigation = new NavigationPage(page);
  const widths = isMobile ? [undefined] : DESKTOP_WIDTHS;

  for (const width of widths) {
    if (width !== undefined) await navigation.setWindowWidth(width);

    await navigation.goto(BASE_ROUTES_PATHS.HOME);
    await navigation.open();

    for (const section of SECTIONS) await navigation.toggleSection(section);
    await expect(navigation.sectionToggle('Lego')).toHaveAttribute('aria-expanded', 'true');

    expect(await navigation.scrollsSideways()).toBe(false);
  }
});

test('sections start collapsed, except the one holding the page', async ({ page }) => {
  const navigation = new NavigationPage(page);

  await navigation.goto(FUNKO_SECTION_PATHS.collections.BASE);
  await navigation.open();

  await expect(navigation.sectionToggle('Funko')).toHaveAttribute('aria-expanded', 'true');
  await expect(navigation.sectionLink('Funko', 'Collections')).toBeVisible();
  await expect(navigation.sectionToggle('Statues')).toHaveAttribute('aria-expanded', 'false');
  await expect(navigation.sectionToggle('Lego')).toHaveAttribute('aria-expanded', 'false');
});

test('a section opened from the keyboard stays open while browsing', async ({ page }) => {
  const navigation = new NavigationPage(page);

  await navigation.goto(FUNKO_SECTION_PATHS.HOME);
  await navigation.open();

  await navigation.toggleSectionWithKeyboard('Lego');
  await expect(navigation.sectionToggle('Lego')).toHaveAttribute('aria-expanded', 'true');

  await navigation.followSectionLink('Funko', 'Tags');
  await expect(page).toHaveURL(FUNKO_SECTION_PATHS.tags.BASE);
  await navigation.open();

  await expect(navigation.sectionToggle('Lego')).toHaveAttribute('aria-expanded', 'true');
});

test('Settings can start every section expanded', async ({ page }) => {
  const navigation = new NavigationPage(page);
  const settings = new SettingsPage(page);

  await settings.goto();
  await settings.setSidebarSections('Start expanded');
  await navigation.reload();
  await navigation.open();

  await expect(navigation.sectionToggle('Books')).toHaveAttribute('aria-expanded', 'true');
  await expect(navigation.sectionToggle('Media')).toHaveAttribute('aria-expanded', 'true');
});
