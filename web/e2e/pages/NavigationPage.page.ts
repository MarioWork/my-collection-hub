import type { Locator, Page } from '@playwright/test';

const WINDOW_HEIGHT = 900;

// The navigation's section groups: the desktop sidebar, or the phone's Menu sheet.
export class NavigationPage {
  private readonly page: Page;
  private readonly menuButton: Locator;

  constructor(page: Page) {
    this.page = page;
    this.menuButton = page.getByRole('banner').getByRole('button', { name: 'Menu' });
  }

  async goto(path: string) {
    await this.page.goto(path);
  }

  async reload() {
    await this.page.reload();
  }

  // A computer window of this width (the phone project keeps its own).
  async setWindowWidth(width: number) {
    await this.page.setViewportSize({ width, height: WINDOW_HEIGHT });
  }

  async toggleSection(section: string) {
    await this.sectionToggle(section).click();
  }

  async followLink(name: string) {
    await this.link(name).click();
  }

  async toggleSectionWithKeyboard(section: string) {
    await this.sectionToggle(section).focus();
    await this.page.keyboard.press('Enter');
  }

  async isPhone() {
    return this.menuButton.isVisible();
  }

  // Phone: opens the Menu sheet. Desktop: the sidebar is always there.
  async open() {
    if (await this.isPhone()) await this.menuButton.click();
  }

  // Phone: the Menu sheet. Desktop: the sidebar's groups.
  private get container(): Locator {
    return this.page.getByRole('dialog').or(this.page.locator('[data-slot=sidebar-content]'));
  }

  sectionToggle(section: string) {
    return this.container.getByRole('button', { name: section, exact: true });
  }

  link(name: string) {
    return this.container.getByRole('link', { name, exact: true });
  }

  // Whether the panel is wider inside than on screen. No accessible signal describes overflow, so it is measured.
  async scrollsSideways() {
    return this.container.evaluate((element) => element.scrollWidth > element.clientWidth);
  }
}
