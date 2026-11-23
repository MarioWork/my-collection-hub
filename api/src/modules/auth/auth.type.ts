// What other modules may import from auth (node-ts-api §3): the session the auth plugin hands every route, and the
// username rule. Everything else stays in the schemas.
import { z } from 'zod';

// What the rest of the API knows about a signed-in request.
export type AuthSession = {
  tokenHash: string;
  userId: number;
  userName: string;
  username: string | null;
  signedInAt: Date;
};

const USERNAME_MIN_LENGTH = 3;
export const USERNAME_MAX_LENGTH = 32;

// Letters, digits, dot, dash and underscore; compared and stored lower-case, so "Mario" signs in as "mario".
export const UsernameSchema = z
  .string()
  .trim()
  .min(USERNAME_MIN_LENGTH)
  .max(USERNAME_MAX_LENGTH)
  .regex(/^[A-Za-z0-9._-]+$/, 'Use letters, digits, dots, dashes or underscores')
  .transform((username) => username.toLowerCase());
