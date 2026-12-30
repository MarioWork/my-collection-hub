import type { Locator, Page } from '@playwright/test';
import type { SectionUtil } from '@app-types/utility';
import { sectionRoutesPaths } from '@application/routes/routesUtils';

const EDIT_PATH_END = '/edit';

// The Edit panel of any section's entry (a dialog on desktop, a page on phones) and its images.
export class EntryEditPage {
  readonly storedImages: Locator;
  readonly newImages: Locator;
  readonly saveButton: Locator;
  readonly error: Locator;

  private readonly page: Page;

  constructor(page: Page) {
    this.page = page;
    this.storedImages = page.getByRole('list', { name: 'Images', exact: true }).getByRole('listitem');
    this.newImages = page.getByRole('list', { name: 'Images to upload' }).getByRole('listitem');
    this.saveButton = page.getByRole('button', { name: /^Save( changes)?$/ });
    this.error = page.getByRole('alert');
  }

  // Through the entry's page first: Save goes back to it.
  async goto(section: SectionUtil, entryId: string) {
    const { entries } = sectionRoutesPaths(section);

    await this.page.goto(entries.detail(entryId));
    await this.page.goto(entries.edit(entryId));
  }

  async chooseImages(paths: string[]) {
    await this.page.getByLabel('Image files').setInputFiles(paths);
  }

  async save() {
    await this.saveButton.click();
  }

  // By the address, not the Save button: its name changes while saving, so it seems gone too early.
  async waitUntilClosed() {
    await this.page.waitForURL((url) => !url.pathname.endsWith(EDIT_PATH_END));
  }
}
