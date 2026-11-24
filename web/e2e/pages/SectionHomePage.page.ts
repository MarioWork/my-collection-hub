import type { Locator, Page } from '@playwright/test';
import { pageHeading } from './pageHeading';

// A section's own home: its heading, the Overview tiles with its totals, and its Add link.
export class SectionHomePage {
  readonly overview: Locator;

  private readonly page: Page;

  constructor(page: Page) {
    this.page = page;
    this.overview = page.getByRole('region', { name: 'Overview' });
  }

  heading(name: string): Locator {
    return pageHeading(this.page, name);
  }

  addLink(label: string): Locator {
    return this.page.getByRole('link', { name: label });
  }
}
