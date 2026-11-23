import type { Locator, Page } from '@playwright/test';
import { SectionUtil } from '@app-types/utility';
import { sectionRoutesPaths } from '@application/routes/routesUtils';

// A section's Configurations page: its managed lists (for Funko, categories and series; for Statues, categories,
// makers and scales; for Media, categories and platforms; for Lego, its categories, called themes; for Books,
// categories, authors and series), each a titled region.
export class ConfigurationsPage {
  readonly categories: Locator;
  readonly series: Locator;
  readonly makers: Locator;
  readonly scales: Locator;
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
    this.platforms = page.getByRole('region', { name: 'Platforms' });
    this.themes = page.getByRole('region', { name: 'Themes' });
    this.authors = page.getByRole('region', { name: 'Authors' });
  }

  async goto(section: SectionUtil = SectionUtil.FUNKO) {
    await this.page.goto(sectionRoutesPaths(section).configurations.BASE);
  }

  // The New form is a dialog on desktop and its own page on phones; either way it is the only Name field on screen.
  async addSeries(name: string) {
    await this.addTo(this.series, 'series', name);
  }

  async addMaker(name: string) {
    await this.addTo(this.makers, 'maker', name);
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
    await this.page.getByRole('textbox', { name: 'Name' }).fill(newName);
    await this.page.getByRole('button', { name: 'Save' }).click();
  }

  async deleteValue(list: Locator, name: string) {
    await list.getByRole('button', { name: `Delete ${name}`, exact: true }).click();
    await this.page.getByRole('alertdialog').getByRole('button', { name: 'Delete' }).click();
  }

  private async addTo(list: Locator, noun: string, name: string) {
    await list.getByRole('link', { name: `New ${noun}` }).click();
    await this.page.getByLabel('Name', { exact: true }).fill(name);
    await this.page.getByRole('button', { name: `Add ${noun}` }).click();
  }
}
