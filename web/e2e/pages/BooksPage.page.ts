import type { Locator, Page } from '@playwright/test';
import { SectionUtil } from '@app-types/utility';
import { sectionRoutesPaths } from '@application/routes/routesUtils';

const BOOKS_PATHS = sectionRoutesPaths(SectionUtil.BOOKS);

// What the Add and Edit forms take: a label per dropdown with the option to pick, and a label per text field with what
// to type in it.
type BookFormFill = {
  picks?: Record<string, string>;
  texts?: Record<string, string>;
};

// The Books section's own pages: the catalogue, Add, and a book's page with its Edit form.
export class BooksPage {
  readonly grid: Locator;
  readonly heading: Locator;

  private readonly page: Page;

  constructor(page: Page) {
    this.page = page;
    this.grid = page.getByRole('list', { name: 'Books' });
    this.heading = page.getByRole('heading', { level: 1 });
  }

  async gotoCatalogue() {
    await this.page.goto(BOOKS_PATHS.catalogue.BASE);
  }

  async gotoAdd() {
    await this.page.goto(BOOKS_PATHS.ADD);
  }

  // The filters are a popover on desktop and a bottom drawer on phones; either way they apply at once, and Escape
  // closes them.
  async filterBy(label: string, option: string) {
    await this.page.getByRole('button', { name: 'Filters' }).click();
    await this.page.getByRole('combobox', { name: label }).selectOption({ label: option });
    await this.page.keyboard.press('Escape');
  }

  async openBook(name: string) {
    await this.grid.getByRole('link', { name: new RegExp(name) }).click();
  }

  // Fills the Add form's name, pickers and text fields, then saves; it lands on the new book's page.
  async add(name: string, fill: BookFormFill) {
    await this.page.getByRole('textbox', { name: 'Name' }).fill(name);
    await this.fillForm(fill);
    await this.page.getByRole('button', { name: 'Save book' }).click();
  }

  // Edit is a dialog on desktop and its own page on phones; its fields are the only ones on screen either way.
  async edit(name: string, fill: BookFormFill) {
    await this.page.getByRole('link', { name: `Edit ${name}` }).click();
    await this.fillForm(fill);
    await this.page.getByRole('button', { name: 'Save', exact: true }).click();
  }

  // A book's summary tile, named after it: its facts (category, author, series, format, ISBN).
  summary(name: string): Locator {
    return this.page.getByRole('region', { name, exact: true });
  }

  private async fillForm({ picks = {}, texts = {} }: BookFormFill) {
    for (const [label, option] of Object.entries(picks)) {
      await this.page.getByRole('combobox', { name: label }).selectOption({ label: option });
    }

    for (const [label, text] of Object.entries(texts)) {
      await this.page.getByRole('textbox', { name: label }).fill(text);
    }
  }
}
