// "Confirm it's you" with a password: the signed-in user's own password refreshes the session's recent sign-in, the
// way a passkey sign-in does (docs/adr/0002-passwords-next-to-passkeys.md).
import { buildApp, type App } from '../../../app.ts';
import { hashPassword } from '../../../lib/passwordHash.ts';
import { prisma } from '../../../lib/prisma.ts';
import { SESSION_COOKIE_NAME } from '../../../lib/sessionCookie.ts';
import { resetTestDb } from '../../../testDb.ts';
import { signIn, type SignedInClient } from '../../../testFixtures.ts';

const URL = '/auth/recent-sign-in';
const MINUTE_MS = 60 * 1000;
const USERNAME = 'mario';
const PASSWORD = 'shelves full of tiny heads';
// Confirming with a password allows this many tries a minute per address, like signing in with one.
const PASSWORD_LIMIT = 5;
const STALE_SIGN_IN_MS = 11 * MINUTE_MS;
let addressCounter = 0;

let app: App;

// The rate limit counts per address: each request speaks from its own unless a test says otherwise.
function nextAddress(): string {
  addressCounter += 1;

  return `10.4.${Math.floor(addressCounter / 250)}.${addressCounter % 250}`;
}

function tokenOf(setCookie: string | string[] | undefined): string {
  const cookies = Array.isArray(setCookie) ? setCookie : [setCookie ?? ''];
  const cookie = cookies.find((candidate) => candidate.startsWith(`${SESSION_COOKIE_NAME}=`)) ?? '';

  return cookie.slice(SESSION_COOKIE_NAME.length + 1).split(';')[0] ?? '';
}

function confirm(api: SignedInClient, password: string, remoteAddress = nextAddress()) {
  return api.inject({ method: 'POST', url: URL, remoteAddress, payload: { password } });
}

function getTags(token: string) {
  return app.inject({ method: 'GET', url: '/tags?section=FUNKO', cookies: { [SESSION_COOKIE_NAME]: token } });
}

// Adding a passkey is one of the changes that needs a recent sign-in (10 minutes).
function startAddPasskey(token: string) {
  return app.inject({ method: 'POST', url: '/auth/passkeys/options', cookies: { [SESSION_COOKIE_NAME]: token } });
}

async function givePassword(userId: number, password: string, username = USERNAME): Promise<void> {
  await prisma.user.update({ where: { id: userId }, data: { username, passwordHash: await hashPassword(password) } });
}

// The user, with USERNAME and PASSWORD, signed in (with a passkey) more than 10 minutes ago.
async function staleOwnerWithPassword(): Promise<SignedInClient> {
  const api = await signIn(app, { signedInAt: new Date(Date.now() - STALE_SIGN_IN_MS) });
  await givePassword(api.userId, PASSWORD);

  return api;
}

beforeAll(async () => {
  app = await buildApp();
});

afterAll(async () => {
  await app.close();
});

beforeEach(async () => {
  await resetTestDb();
});

describe('POST /auth/recent-sign-in', () => {
  it('replaces the session with a fresh password one when the password is right, so recent-sign-in changes work', async () => {
    const api = await staleOwnerWithPassword();
    expect((await startAddPasskey(api.token)).statusCode).toBe(403);

    const response = await confirm(api, PASSWORD);

    expect(response.statusCode).toBe(200);
    expect(response.json()).toEqual({
      user: { name: 'Tester', username: USERNAME },
    });
    const newToken = tokenOf(response.headers['set-cookie']);
    expect((await startAddPasskey(newToken)).statusCode).toBe(200);
    expect((await getTags(api.token)).statusCode).toBe(401);
    const session = await prisma.session.findFirstOrThrow({ select: { signInMethod: true, passkeyId: true } });
    expect(session).toEqual({ signInMethod: 'PASSWORD', passkeyId: null });
  });

  it('returns 401 SIGN_IN_FAILED and keeps the session when the password is wrong', async () => {
    const withPassword = await staleOwnerWithPassword();

    const answer = await confirm(withPassword, `${PASSWORD}!`);

    expect(answer.statusCode).toBe(401);
    expect(answer.json()).toEqual({ code: 'SIGN_IN_FAILED', message: "That password doesn't match. Try again." });
    expect(answer.headers['set-cookie']).toBeUndefined();
    expect((await getTags(withPassword.token)).statusCode).toBe(200);
    expect((await startAddPasskey(withPassword.token)).statusCode).toBe(403);
  });

  it('returns 429 but never locks the account when one address tries more than 5 times a minute', async () => {
    const api = await staleOwnerWithPassword();
    const remoteAddress = nextAddress();

    const responses = [];
    for (let attempt = 0; attempt <= PASSWORD_LIMIT; attempt += 1) {
      responses.push(await confirm(api, 'wrong password, sorry', remoteAddress));
    }

    expect(responses.at(-1)?.statusCode).toBe(429);
    const fromElsewhere = await confirm(api, PASSWORD);
    expect(fromElsewhere.statusCode).toBe(200);
  });

  it('returns 400 when the body has no password', async () => {
    const api = await staleOwnerWithPassword();

    const response = await api.inject({ method: 'POST', url: URL, remoteAddress: nextAddress(), payload: {} });

    expect(response.statusCode).toBe(400);
  });

  it('returns 401 without a session', async () => {
    const response = await app.inject({ method: 'POST', url: URL, payload: { password: PASSWORD } });

    expect(response.statusCode).toBe(401);
    expect(response.json()).toMatchObject({ code: 'UNAUTHORIZED' });
  });
});
