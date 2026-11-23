import type { Locator, Page } from '@playwright/test';
import { SectionUtil } from '@app-types/utility';
import { sectionRoutesPaths } from '@application/routes/routesUtils';

const LEGO_PATHS = sectionRoutesPaths(SectionUtil.LEGO);

// The fields of a set's form a test fills in, by their label ("Set number", "Pieces"...).
type LegoSetFields = Record<string, string>;

// The Lego section's own pages: the catalogue, Add, and a set's page with its Edit form.
export class LegoPage {
  readonly grid: Locator;
  readonly heading: Locator;
  readonly formError: Locator;

  private readonly page: Page;

  constructor(page: Page) {
    this.page = page;
    this.grid = page.getByRole('list', { name: 'Sets' });
    this.heading = page.getByRole('heading', { level: 1 });
    this.formError = page.getByRole('form', { name: 'New set' }).getByRole('alert');
  }

  async gotoCatalogue() {
    await this.page.goto(LEGO_PATHS.catalogue.BASE);
  }

  async gotoAdd() {
    await this.page.goto(LEGO_PATHS.ADD);
  }

  // The filters are a popover on desktop and a bottom drawer on phones; either way they apply at once, and Escape
  // closes them.
  async filterBy(label: string, option: string) {
    await this.page.getByRole('button', { name: 'Filters' }).click();
    await this.page.getByRole('combobox', { name: label }).selectOption({ label: option });
    await this.page.keyboard.press('Escape');
  }

  async openSet(name: string) {
    await this.grid.getByRole('link', { name: new RegExp(name) }).click();
  }

  // Fills the Add form's name, theme and text fields, then saves; it lands on the new set's page.
  async add(name: string, theme: string, fields: LegoSetFields) {
    await this.page.getByRole('textbox', { name: 'Name' }).fill(name);
    await this.page.getByRole('combobox', { name: 'Theme' }).selectOption({ label: theme });
    await this.fillFields(fields);
    await this.page.getByRole('button', { name: 'Save set' }).click();
  }

  // Edit is a dialog on desktop and its own page on phones; its fields are the only ones on screen either way.
  async edit(name: string, fields: LegoSetFields) {
    await this.page.getByRole('link', { name: `Edit ${name}` }).click();
    await this.fillFields(fields);
    await this.page.getByRole('button', { name: 'Save', exact: true }).click();
  }

  // The Add form's refusal links to the set that already has the set number.
  async openExistingSet() {
    await this.formError.getByRole('link', { name: 'Open it' }).click();
  }

  // A set's summary tile, named after it: its facts (theme, set number, pieces, year).
  summary(name: string): Locator {
    return this.page.getByRole('region', { name, exact: true });
  }

  private async fillFields(fields: LegoSetFields) {
    for (const [label, value] of Object.entries(fields)) {
      await this.page.getByRole('textbox', { name: label }).fill(value);
    }
  }
}
