import type { Locator, Page } from '@playwright/test';
import { BASE_ROUTES_PATHS } from '@application/routes/routesUtils';

// The global Home: a card per section, the recent adds and a search across every section.
export class HomePage {
  readonly sections: Locator;

  private readonly page: Page;

  constructor(page: Page) {
    this.page = page;
    this.sections = page.getByRole('region', { name: 'Sections' });
  }

  async goto() {
    await this.page.goto(BASE_ROUTES_PATHS.HOME);
  }

  sectionCard(name: string) {
    return this.sections.getByRole('article', { name });
  }

  async searchEverySection(text: string) {
    const search = this.page.getByRole('search', { name: 'Search every section' });

    await search.getByRole('textbox', { name: 'Search every section' }).fill(text);
    await search.getByRole('button', { name: 'Search' }).click();
  }

  // On the Search page it leads to: one hit of a result group ("Funkos", "Statues"...).
  async openSearchResult(group: string, name: RegExp) {
    await this.page.getByRole('region', { name: group }).getByRole('link', { name }).click();
  }

  async openSection(name: string) {
    await this.sectionCard(name).getByRole('link', { name }).click();
  }
}
