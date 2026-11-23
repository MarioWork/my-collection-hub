import type { Locator, Page } from '@playwright/test';
import { SectionUtil } from '@app-types/utility';
import { SECTION_ROUTES_PATHS } from '../../src/application/routes/routesUtils';

// A section's Configurations page: its managed lists (for Funko, categories and series), each a titled region.
export class ConfigurationsPage {
  readonly categories: Locator;
  readonly series: Locator;

  private readonly page: Page;

  constructor(page: Page) {
    this.page = page;
    this.categories = page.getByRole('region', { name: 'Categories' });
    this.series = page.getByRole('region', { name: 'Series' });
  }

  async goto() {
    await this.page.goto(SECTION_ROUTES_PATHS.configurations(SectionUtil.FUNKO));
  }

  // The New form is a dialog on desktop and its own page on phones; either way it is the only Name field on screen.
  async addSeries(name: string) {
    await this.series.getByRole('link', { name: 'New series' }).click();
    await this.page.getByLabel('Name', { exact: true }).fill(name);
    await this.page.getByRole('button', { name: 'Add series' }).click();
  }
}
