import { HttpError } from '../../../lib/httpErrors.ts';
import { hashPassword } from '../../../lib/passwordHash.ts';
import type { SignedInResponse } from '../auth.schema.ts';
import { assertRecentSignIn, log, toSignedInResponse } from '../auth.service.ts';
import type { AuthSession } from '../auth.type.ts';
import { isCommonPassword } from './password.commonPasswords.ts';
import { passwordRepository } from './password.repository.ts';
import type { SetPassword } from './password.schema.ts';

const COMMON_PASSWORD_MESSAGE = 'That password is too common. Pick one nobody would guess.';

// Sets or changes the username and password. Needs a recent sign-in; the length is checked by the schema, the
// common-password list here. Every other session a password opened ends; this one stays.
export async function setPassword(
  session: AuthSession,
  { username, password }: SetPassword,
): Promise<SignedInResponse> {
  assertRecentSignIn(session);

  if (isCommonPassword(password)) {
    throw new HttpError(COMMON_PASSWORD_MESSAGE, { code: 'COMMON_PASSWORD', statusCode: 400 });
  }

  const user = await passwordRepository.setPassword({
    userId: session.userId,
    username,
    passwordHash: await hashPassword(password),
    keepTokenHash: session.tokenHash,
  });

  log.info({ userId: session.userId }, 'password set');

  return toSignedInResponse(user);
}
