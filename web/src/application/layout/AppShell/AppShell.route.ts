import type { ShouldRevalidateFunction } from 'react-router';
import { isSignedInUserKnown } from '@application/routes/signedInUserMiddleware';

export { default as Component } from './AppShell';
export { loader } from './appShellLoader';

// The shell's loader holds the signed-in user, from the middleware's cache. It re-runs only once the user was
// forgotten (a saved password, a new sign-in): signedInUserMiddleware then asks the API again.
export const shouldRevalidate: ShouldRevalidateFunction = () => !isSignedInUserKnown();
