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

  async followSectionLink(section: string, name: string) {
    await this.sectionLink(section, name).click();
  }

  async toggleSectionWithKeyboard(section: string) {
    await this.sectionToggle(section).focus();
    await this.page.keyboard.press('Enter');
  }

  // Phone: opens the Menu sheet, once the shell is on screen. Desktop: the sidebar is always there.
  async open() {
    await this.menuButton.or(this.sidebarContent).waitFor();

    const isPhone = await this.menuButton.isVisible();

    if (isPhone) await this.menuButton.click();
  }

  // The vendored shadcn sidebar's scrolling content has no role of its own, so its data-slot finds it.
  private get sidebarContent(): Locator {
    return this.page.locator('[data-slot=sidebar-content]');
  }

  // Phone: the Menu sheet. Desktop: the sidebar's groups.
  private get container(): Locator {
    return this.page.getByRole('dialog').or(this.sidebarContent);
  }

  sectionToggle(section: string) {
    return this.container.getByRole('button', { name: section, exact: true });
  }

  // A section's group: a group in the sidebar, a region in the phone menu.
  private sectionGroup(section: string): Locator {
    return this.container
      .getByRole('group', { name: section, exact: true })
      .or(this.container.getByRole('region', { name: section, exact: true }));
  }

  sectionLink(section: string, name: string) {
    return this.sectionGroup(section).getByRole('link', { name, exact: true });
  }

  // Whether the panel is wider inside than on screen. No accessible signal describes overflow, so it is measured.
  async scrollsSideways() {
    return this.container.evaluate((element) => element.scrollWidth > element.clientWidth);
  }
}
