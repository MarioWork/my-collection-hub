import type { Locator, Page } from '@playwright/test';
import { BASE_ROUTES_PATHS } from '@application/routes/routesUtils';
import { pageHeading } from './pageHeading';

// The global Home: a card per section, the recent adds and a search across every section.
export class HomePage {
  readonly sections: Locator;
  // One card per live section.
  readonly sectionCards: Locator;
  readonly recentlyAddedHeading: Locator;
  // Home has no Add: any link starting "Add" in the page's content is a mistake.
  readonly addLinks: Locator;

  private readonly page: Page;

  constructor(page: Page) {
    this.page = page;
    this.sections = page.getByRole('region', { name: 'Sections' });
    this.sectionCards = this.sections.getByRole('article');
    this.recentlyAddedHeading = page.getByRole('heading', { name: 'Recently added' });
    this.addLinks = page.getByRole('main').getByRole('link', { name: /^Add/ });
  }

  async goto() {
    await this.page.goto(BASE_ROUTES_PATHS.HOME);
  }

  // "Home" here, "Search" after a search, an entry's name after opening a hit.
  heading(name: string): Locator {
    return pageHeading(this.page, name);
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
  searchResult(group: string, name: RegExp): Locator {
    return this.page.getByRole('region', { name: group }).getByRole('link', { name });
  }

  async openSearchResult(group: string, name: RegExp) {
    await this.searchResult(group, name).click();
  }

  async openSection(name: string) {
    await this.sectionCard(name).getByRole('link', { name }).click();
  }
}
