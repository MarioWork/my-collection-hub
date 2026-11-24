import type { Locator, Page } from '@playwright/test';
import { SectionUtil } from '@app-types/utility';
import { sectionRoutesPaths } from '../../src/application/routes/routesUtils';

export class CollectionDetailPage {
  readonly main: Locator;

  private readonly page: Page;

  constructor(page: Page) {
    this.page = page;
    this.main = page.getByRole('main');
  }

  async goto(collectionId: string, section: SectionUtil = SectionUtil.FUNKO) {
    await this.page.goto(sectionRoutesPaths(section).collections.detail(collectionId));
  }

  // Items open in the large grid; the list (a table on desktop, cards on a phone) shows each item's details.
  async showAsList() {
    await this.page.getByRole('button', { name: /^Layout:/ }).click();
    await this.page.getByRole('menuitemradio', { name: /^List/ }).click();
  }

  // One item of the list: a table row on desktop, a list item on a phone. Matched by its entry's own link, so a
  // tag's list item or "Spider-Man (Integrated Suit)" never counts as "Spider-Man".
  itemFor(entryName: string) {
    const entryLink = this.page.getByRole('link', { name: entryName, exact: true });

    return this.main.getByRole('row').or(this.main.getByRole('listitem')).filter({ has: entryLink });
  }

  // Anything on the page that would add an entry or an item here: a link or button named Add / Pick.
  addControls() {
    return this.main.getByRole('link', { name: /^(Add|Pick)/ }).or(this.main.getByRole('button', { name: /^Add/ }));
  }

  async removeItem(entryName: string) {
    await this.itemFor(entryName)
      .getByRole('button', { name: `Actions for ${entryName}` })
      .click();
    await this.page.getByRole('menuitem', { name: 'Remove', exact: true }).click();
  }

  // The question a removal of an entry's last copy asks instead: "This is the last copy of <name>".
  lastCopyDialog(entryName: string): Locator {
    return this.page.getByRole('alertdialog', { name: `This is the last copy of ${entryName}` });
  }

  async confirmDeleteEntry(entryName: string) {
    await this.lastCopyDialog(entryName).getByRole('button', { name: 'Delete' }).click();
  }

  async undo() {
    await this.page.getByRole('region', { name: 'Notifications' }).getByRole('button', { name: 'Undo' }).click();
  }
}
