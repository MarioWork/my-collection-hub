import type { Locator, Page } from '@playwright/test';
import { SectionUtil } from '@app-types/utility';
import { sectionRoutesPaths } from '@application/routes/routesUtils';
import { SECTION_ENTRY_LABELS, SECTION_ENTRY_NOUNS } from '@utils/sectionUtils';

// What the Add and Edit forms take: a label per dropdown with the option to pick, and a label per text field with what
// to type in it.
export type EntryFormFill = {
  picks?: Record<string, string>;
  texts?: Record<string, string>;
};

// A section's own pages (Statues, Media, Lego, Books): the catalogue, Add, and an entry's page with its Edit form.
export class SectionPage {
  readonly grid: Locator;
  readonly heading: Locator;

  private readonly page: Page;
  private readonly section: SectionUtil;
  private readonly entryNoun: string;

  constructor(page: Page, section: SectionUtil) {
    this.page = page;
    this.section = section;
    this.entryNoun = SECTION_ENTRY_NOUNS[section];
    this.grid = page.getByRole('list', { name: SECTION_ENTRY_LABELS[section], exact: true });
    this.heading = page.getByRole('heading', { level: 1 });
  }

  async gotoCatalogue() {
    await this.page.goto(sectionRoutesPaths(this.section).catalogue.BASE);
  }

  async gotoAdd() {
    await this.page.goto(sectionRoutesPaths(this.section).ADD);
  }

  // The filters are a popover on desktop and a bottom drawer on phones; either way they apply at once, and Escape
  // closes them.
  async filterBy(label: string, option: string) {
    await this.page.getByRole('button', { name: 'Filters' }).click();
    await this.page.getByRole('combobox', { name: label }).selectOption({ label: option });
    await this.page.keyboard.press('Escape');
  }

  async openEntry(name: string) {
    await this.grid.getByRole('link', { name: new RegExp(name) }).click();
  }

  // Fills the Add form's name, pickers and text fields, then saves; it lands on the new entry's page.
  async add(name: string, fill: EntryFormFill) {
    await this.page.getByRole('textbox', { name: 'Name' }).fill(name);
    await this.fillForm(fill);
    await this.page.getByRole('button', { name: `Save ${this.entryNoun}` }).click();
  }

  // Edit is a dialog on desktop and its own page on phones; its fields are the only ones on screen either way.
  async edit(name: string, fill: EntryFormFill) {
    await this.page.getByRole('link', { name: `Edit ${name}` }).click();
    await this.fillForm(fill);
    await this.page.getByRole('button', { name: 'Save', exact: true }).click();
  }

  // An entry's summary tile, named after it: its facts.
  summary(name: string): Locator {
    return this.page.getByRole('region', { name, exact: true });
  }

  private async fillForm({ picks = {}, texts = {} }: EntryFormFill) {
    for (const [label, option] of Object.entries(picks)) {
      await this.page.getByRole('combobox', { name: label }).selectOption({ label: option });
    }

    for (const [label, text] of Object.entries(texts)) {
      await this.page.getByRole('textbox', { name: label }).fill(text);
    }
  }
}
