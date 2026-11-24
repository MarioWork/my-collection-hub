import type { Locator, Page } from '@playwright/test';
import { SectionUtil } from '@app-types/utility';
import { sectionRoutesPaths } from '@application/routes/routesUtils';

// A section's Configurations page: its managed lists (for Funko, categories and series; for Statues, categories,
// makers and scales; for Media, its categories; for Games, its categories, called genres, and platforms; for
// Lego, its categories, called themes; for Books, categories, authors and series), each a titled region.
export class ConfigurationsPage {
  readonly categories: Locator;
  readonly series: Locator;
  readonly makers: Locator;
  readonly scales: Locator;
  readonly genres: Locator;
  readonly platforms: Locator;
  readonly themes: Locator;
  readonly authors: Locator;

  private readonly page: Page;

  constructor(page: Page) {
    this.page = page;
    this.categories = page.getByRole('region', { name: 'Categories' });
    this.series = page.getByRole('region', { name: 'Series' });
    this.makers = page.getByRole('region', { name: 'Makers' });
    this.scales = page.getByRole('region', { name: 'Scales' });
    this.genres = page.getByRole('region', { name: 'Genres' });
    this.platforms = page.getByRole('region', { name: 'Platforms' });
    this.themes = page.getByRole('region', { name: 'Themes' });
    this.authors = page.getByRole('region', { name: 'Authors' });
  }

  // Opens the page with every list unfolded: a long list shows only its first few values until Show all.
  async goto(section: SectionUtil = SectionUtil.FUNKO) {
    await this.page.goto(sectionRoutesPaths(section).configurations.BASE);
    await this.page.getByRole('heading', { level: 1, name: 'Configurations' }).waitFor();

    // Each click turns that button into Show less, so always click the first one left.
    const showAll = this.page.getByRole('button', { name: /^Show all/ });

    while ((await showAll.count()) > 0) {
      await showAll.first().click();
    }
  }

  // The New form is a dialog on desktop and its own page on phones; either way it is the only Name field on screen.
  async addSeries(name: string) {
    await this.addTo(this.series, 'series', name);
  }

  async addMaker(name: string) {
    await this.addTo(this.makers, 'maker', name);
  }

  async addGenre(name: string) {
    await this.addTo(this.genres, 'genre', name);
  }

  async addPlatform(name: string) {
    await this.addTo(this.platforms, 'platform', name);
  }

  async addTheme(name: string) {
    await this.addTo(this.themes, 'theme', name);
  }

  async addAuthor(name: string) {
    await this.addTo(this.authors, 'author', name);
  }

  // Rename swaps the row for its inline form, whose Name field is the only one on screen.
  async renameValue(list: Locator, name: string, newName: string) {
    await list.getByRole('button', { name: `Rename ${name}` }).click();
    await list.getByRole('textbox', { name: 'Name' }).fill(newName);
    await list.getByRole('button', { name: 'Save' }).click();
  }

  private async addTo(list: Locator, noun: string, name: string) {
    await list.getByRole('link', { name: `New ${noun}` }).click();
    await this.page.getByLabel('Name', { exact: true }).fill(name);
    await this.page.getByRole('button', { name: `Add ${noun}` }).click();
  }
}
