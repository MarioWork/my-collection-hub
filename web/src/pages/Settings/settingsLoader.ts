import authService from '@services/authService/authService';

// Settings sits outside every section: what Add starts with and how each list opens are set on each section's
// Configurations page instead.
export async function loader() {
  const passkeys = await authService.getPasskeys();

  return { passkeys: passkeys.data };
}
