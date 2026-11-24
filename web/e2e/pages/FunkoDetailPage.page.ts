import type { Locator, Page } from '@playwright/test';

export class FunkoDetailPage {
  readonly title: Locator;
  // The delete confirmation, once Delete (or taking away the last copy) has opened it.
  readonly deleteDialog: Locator;

  private readonly page: Page;

  constructor(page: Page) {
    this.page = page;
    this.title = page.getByRole('heading', { level: 1 });
    this.deleteDialog = page.getByRole('alertdialog');
  }

  // An item of the open ⋯ menu.
  menuItem(name: string): Locator {
    return this.page.getByRole('menuitem', { name, exact: true });
  }

  // The funko's own ⋯ menu; each collection row has one too ("Actions for Owned").
  async openActionsMenu(funkoName: string) {
    await this.page
      .getByRole('main')
      .getByRole('button', { name: `Actions for ${funkoName}`, exact: true })
      .click();
  }

  async hoverMenuItem(name: string) {
    await this.menuItem(name).hover();
  }

  async openDeleteDialog(funkoName: string) {
    await this.openActionsMenu(funkoName);
    await this.menuItem('Delete').click();
  }

  // Untoggles a one-tap collection (Owned, Wishlist) the funko is in.
  async untoggleCollection(collectionName: string) {
    await this.page.getByRole('button', { name: collectionName, pressed: true }).click();
  }

  async confirmDelete() {
    await this.deleteDialog.getByRole('button', { name: 'Delete' }).click();
  }
}
