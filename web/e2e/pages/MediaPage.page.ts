import type { Locator, Page } from '@playwright/test';
import { SectionUtil } from '@app-types/utility';
import { sectionRoutesPaths } from '@application/routes/routesUtils';

const MEDIA_PATHS = sectionRoutesPaths(SectionUtil.MEDIA);

// The fields a title's form fills in: dropdown picks by label, and typed text (the year).
type MediaTitleFields = { picks?: Record<string, string>; year?: string };

// The Media section's own pages: the catalogue, Add, and a title's page with its Edit form.
export class MediaPage {
  readonly grid: Locator;
  readonly heading: Locator;

  private readonly page: Page;

  constructor(page: Page) {
    this.page = page;
    this.grid = page.getByRole('list', { name: 'Titles' });
    this.heading = page.getByRole('heading', { level: 1 });
  }

  async gotoCatalogue() {
    await this.page.goto(MEDIA_PATHS.catalogue.BASE);
  }

  async gotoAdd() {
    await this.page.goto(MEDIA_PATHS.ADD);
  }

  // The filters are a popover on desktop and a bottom drawer on phones; either way they apply at once, and Escape
  // closes them.
  async filterBy(label: string, option: string) {
    await this.page.getByRole('button', { name: 'Filters' }).click();
    await this.page.getByRole('combobox', { name: label }).selectOption({ label: option });
    await this.page.keyboard.press('Escape');
  }

  async openTitle(name: string) {
    await this.grid.getByRole('link', { name: new RegExp(name) }).click();
  }

  // Fills the Add form's name, pickers and year, then saves; it lands on the new title's page.
  async add(name: string, fields: MediaTitleFields) {
    await this.page.getByRole('textbox', { name: 'Name' }).fill(name);
    await this.fill(fields);
    await this.page.getByRole('button', { name: 'Save title' }).click();
  }

  // Edit is a dialog on desktop and its own page on phones; its fields are the only ones on screen either way.
  async edit(name: string, fields: MediaTitleFields) {
    await this.page.getByRole('link', { name: `Edit ${name}` }).click();
    await this.fill(fields);
    await this.page.getByRole('button', { name: 'Save', exact: true }).click();
  }

  // A title's summary tile, named after it: its facts (category, type, format, platform, year).
  summary(name: string): Locator {
    return this.page.getByRole('region', { name, exact: true });
  }

  private async fill({ picks = {}, year }: MediaTitleFields) {
    for (const [label, option] of Object.entries(picks)) {
      await this.page.getByRole('combobox', { name: label }).selectOption({ label: option });
    }

    if (year !== undefined) await this.page.getByRole('textbox', { name: 'Year' }).fill(year);
  }
}
