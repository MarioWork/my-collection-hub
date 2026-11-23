import { mockStore } from '@mocks/mockStore';
import { expect, test } from '../fixtures/app.fixture';
import { SettingsPage } from '../pages/SettingsPage.page';

const PASSWORD = 'shelves full of tiny heads';
const NEW_PASSWORD = 'a shelf of tiny vinyl heads';

// The user has a password and signed in more than 10 minutes ago: changing it asks "confirm it's you", and the
// current password does it, with no passkey.
test('a user with a password confirms it is them with it, then changes it', async ({ page }) => {
  Object.assign(mockStore.auth, { username: 'mario', password: PASSWORD, isSignInRecent: false });
  const settings = new SettingsPage(page);

  await settings.goto();
  await settings.changePasswordConfirmingWith(NEW_PASSWORD, PASSWORD);

  expect(mockStore.auth.password).toBe(NEW_PASSWORD);
});
