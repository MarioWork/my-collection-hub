import type { Locator, Page } from '@playwright/test';
import type { SectionUtil } from '@app-types/utility';
import { sectionRoutesPaths } from '@application/routes/routesUtils';

// A section's Tags page: its labels, and the New tag form (a dialog on desktop, its own page on phones).
export class TagListPage {
  readonly heading: Locator;
  readonly main: Locator;

  private readonly page: Page;

  constructor(page: Page) {
    this.page = page;
    this.heading = page.getByRole('heading', { level: 1, name: 'Tags' });
    this.main = page.getByRole('main');
  }

  // Each tag's row carries a Rename button named after it: the row's handle by role.
  renameButton(name: string): Locator {
    return this.main.getByRole('button', { name: `Rename ${name}`, exact: true });
  }

  async goto(section: SectionUtil) {
    await this.page.goto(sectionRoutesPaths(section).tags.BASE);
  }

  // The header's New on desktop, the floating add button on phones: only one of them is shown.
  async add(name: string) {
    await this.page.getByRole('link', { name: 'New tag' }).filter({ visible: true }).click();
    await this.page.getByLabel('Name', { exact: true }).fill(name);
    await this.page.getByRole('button', { name: 'Add tag' }).click();
  }
}
