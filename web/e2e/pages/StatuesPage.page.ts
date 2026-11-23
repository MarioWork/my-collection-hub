import type { Locator, Page } from '@playwright/test';
import { SectionUtil } from '@app-types/utility';
import { sectionRoutesPaths } from '@application/routes/routesUtils';

const STATUES_PATHS = sectionRoutesPaths(SectionUtil.STATUES);

// The Statues section's own pages: the catalogue, Add, and a statue's page with its Edit form.
export class StatuesPage {
  readonly grid: Locator;
  readonly heading: Locator;

  private readonly page: Page;

  constructor(page: Page) {
    this.page = page;
    this.grid = page.getByRole('list', { name: 'Statues' });
    this.heading = page.getByRole('heading', { level: 1 });
  }

  async gotoCatalogue() {
    await this.page.goto(STATUES_PATHS.catalogue.BASE);
  }

  async gotoAdd() {
    await this.page.goto(STATUES_PATHS.ADD);
  }

  // The filters are a popover on desktop and a bottom drawer on phones; either way they apply at once, and Escape
  // closes them.
  async filterBy(label: string, option: string) {
    await this.page.getByRole('button', { name: 'Filters' }).click();
    await this.page.getByRole('combobox', { name: label }).selectOption({ label: option });
    await this.page.keyboard.press('Escape');
  }

  async openStatue(name: string) {
    await this.grid.getByRole('link', { name: new RegExp(name) }).click();
  }

  // Fills the Add form's name and pickers, then saves; it lands on the new statue's page.
  async add(name: string, picks: Record<string, string>) {
    await this.page.getByRole('textbox', { name: 'Name' }).fill(name);

    for (const [label, option] of Object.entries(picks)) {
      await this.page.getByRole('combobox', { name: label }).selectOption({ label: option });
    }

    await this.page.getByRole('button', { name: 'Save statue' }).click();
  }

  // Edit is a dialog on desktop and its own page on phones; its fields are the only ones on screen either way.
  async edit(name: string, picks: Record<string, string>) {
    await this.page.getByRole('link', { name: `Edit ${name}` }).click();

    for (const [label, option] of Object.entries(picks)) {
      await this.page.getByRole('combobox', { name: label }).selectOption({ label: option });
    }

    await this.page.getByRole('button', { name: 'Save', exact: true }).click();
  }

  // A statue's summary tile, named after it: its facts (category, maker, scale).
  summary(name: string): Locator {
    return this.page.getByRole('region', { name, exact: true });
  }
}
