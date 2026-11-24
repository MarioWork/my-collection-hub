import type { Locator, Page } from '@playwright/test';
import { BASE_ROUTES_PATHS } from '../../src/application/routes/routesUtils';

type SidebarSectionsChoice = 'Start collapsed' | 'Start expanded';

export class SettingsPage {
  readonly passkeys: Locator;

  private readonly page: Page;

  constructor(page: Page) {
    this.page = page;
    this.passkeys = page.getByRole('list', { name: 'Passkeys' }).getByRole('listitem');
  }

  async goto() {
    await this.page.goto(BASE_ROUTES_PATHS.SETTINGS);
  }

  async setSidebarSections(choice: SidebarSectionsChoice) {
    await this.page.getByRole('group', { name: 'Sidebar sections' }).getByRole('button', { name: choice }).click();
  }

  // Fresh from sign-in, so no "confirm it's you" step comes first.
  async setPassword(username: string, password: string) {
    await this.page.getByRole('button', { name: 'Set a password' }).click();
    const dialog = this.page.getByRole('dialog', { name: 'Set a password' });
    await dialog.getByLabel('Username').fill(username);
    await dialog.getByLabel('New password').fill(password);
    await dialog.getByRole('button', { name: 'Save password' }).click();
    await dialog.waitFor({ state: 'hidden' });
  }

  // Signed in more than 10 minutes ago: Save asks "confirm it's you" in the same dialog, and the current password
  // does it.
  async changePasswordConfirmingWith(newPassword: string, currentPassword: string) {
    await this.page.getByRole('button', { name: 'Change password' }).click();
    // The same dialog takes the confirm step, under its own title.
    const dialog = this.page.getByRole('dialog');
    await dialog.getByLabel('New password').fill(newPassword);
    await dialog.getByRole('button', { name: 'Save password' }).click();
    await dialog.getByLabel('Your current password').fill(currentPassword);
    await dialog.getByRole('button', { name: 'Confirm with password' }).click();
    await dialog.waitFor({ state: 'hidden' });
  }

  async signOut() {
    await this.page.getByRole('button', { name: 'Sign out', exact: true }).click();
  }
}
