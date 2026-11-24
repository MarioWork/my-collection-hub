import type { Locator, Page } from '@playwright/test';
import { BASE_ROUTES_PATHS } from '../../src/application/routes/routesUtils';

type SidebarSectionsChoice = 'Start collapsed' | 'Start expanded';

type MoveDirection = 'up' | 'down';

export class SettingsPage {
  readonly passkeys: Locator;

  private readonly page: Page;

  constructor(page: Page) {
    this.page = page;
    this.passkeys = page.getByRole('list', { name: 'Passkeys' }).getByRole('listitem');
  }

  // The "Sections" preference: one switch per section, named "Show <section>", in the chosen order.
  get sectionSwitches(): Locator {
    return this.page.getByRole('list', { name: 'Sections' }).getByRole('switch');
  }

  sectionSwitch(section: string): Locator {
    return this.page.getByRole('switch', { name: `Show ${section}` });
  }

  moveButton(section: string, direction: MoveDirection): Locator {
    return this.page.getByRole('button', { name: `Move ${section} ${direction}` });
  }

  async toggleSection(section: string) {
    await this.sectionSwitch(section).click();
  }

  // From the keyboard alone: the focus stays on the pressed button, so Enter moves the same section again.
  async moveSectionWithKeyboard(section: string, direction: MoveDirection, times: number) {
    await this.moveButton(section, direction).focus();

    for (let press = 0; press < times; press += 1) await this.page.keyboard.press('Enter');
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
