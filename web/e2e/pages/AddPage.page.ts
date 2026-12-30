import type { Locator, Page } from '@playwright/test';
import { FUNKO_SECTION_PATHS } from '../../src/application/routes/routesUtils';

type FunkoDetails = {
  name: string;
  number: string;
  categoryName: string;
  seriesName: string;
};

export class AddPage {
  readonly main: Locator;
  readonly savedCard: Locator;
  readonly barcodeField: Locator;
  readonly scanner: Locator;

  private readonly page: Page;

  constructor(page: Page) {
    this.page = page;
    this.main = page.getByRole('main');
    this.savedCard = page.getByRole('region', { name: 'Saved' });
    this.barcodeField = page.getByLabel('Barcode (optional)');
    this.scanner = page.getByRole('dialog', { name: 'Scan barcode' });
  }

  async goto() {
    await this.page.goto(FUNKO_SECTION_PATHS.ADD);
  }

  async fillDetails({ name, number, categoryName, seriesName }: FunkoDetails) {
    await this.page.getByLabel('Name', { exact: true }).fill(name);
    await this.page.getByLabel('Number', { exact: true }).fill(number);
    await this.page.getByLabel('Category', { exact: true }).selectOption({ label: categoryName });
    await this.page.getByLabel('Series', { exact: true }).selectOption({ label: seriesName });
  }

  async save() {
    await this.main.getByRole('button', { name: 'Save funko' }).click();
  }

  async openScanner() {
    await this.page.getByRole('button', { name: 'Scan barcode' }).click();
  }

  async chooseImages(paths: string[]) {
    await this.page.getByLabel('Image files').setInputFiles(paths);
  }

  imagesToUpload() {
    return this.page.getByRole('list', { name: 'Images to upload' }).getByRole('listitem');
  }

  // The names of the collections picked, read from each chip's remove button ("Remove Owned" → "Owned").
  pickedCollectionNames(): Promise<string[]> {
    const removeButtons = this.main
      .getByRole('toolbar', { name: 'Add to collections' })
      .getByRole('button', { name: /^Remove / });

    return removeButtons.evaluateAll((buttons) =>
      buttons.map((button) => (button.getAttribute('aria-label') ?? '').replace(/^Remove /, '')),
    );
  }

  // The one set of copy details, for every picked collection.
  async fillPrice(price: string) {
    await this.main.getByRole('region', { name: 'Collections' }).getByLabel('Paid (EUR)').fill(price);
  }

  async pickCollection(name: string) {
    await this.main.getByRole('combobox', { name: 'Add to collections' }).fill(name);
    await this.page.getByRole('option', { name }).click();
  }

  // Backspace in the empty input drops the last chip.
  async dropLastCollection() {
    const input = this.main.getByRole('combobox', { name: 'Add to collections' });

    await input.fill('');
    await input.press('Backspace');
  }

  async addAnother() {
    await this.savedCard.getByRole('button', { name: 'Add another' }).click();
  }

  async openSavedFunko(name: string) {
    await this.savedCard.getByRole('link', { name: `Open ${name}` }).click();
  }
}
