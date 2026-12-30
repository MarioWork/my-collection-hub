import type { Locator, Page } from '@playwright/test';

// The full-screen image viewer, opened from an entry's page.
export class ImageViewerPage {
  readonly dialog: Locator;
  readonly image: Locator;
  readonly closeButton: Locator;
  readonly previousButton: Locator;
  readonly nextButton: Locator;

  private readonly page: Page;

  constructor(page: Page) {
    this.page = page;
    this.dialog = page.getByRole('dialog', { name: /, image \d+ of \d+$/ });
    this.image = this.dialog.getByRole('img');
    this.closeButton = this.dialog.getByRole('button', { name: 'Close' });
    this.previousButton = this.dialog.getByRole('button', { name: 'Previous image' });
    this.nextButton = this.dialog.getByRole('button', { name: 'Next image' });
  }

  async open(entryPath: string) {
    await this.page.goto(entryPath);
    await this.page.getByRole('button', { name: /^Open image .* full size$/ }).click();
  }
}
