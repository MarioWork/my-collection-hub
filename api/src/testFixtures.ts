// Row factories for tests. Each test creates its own data through these; nothing is shared between tests.
import type { InjectOptions, LightMyRequestResponse } from 'fastify';
import { randomBytes } from 'node:crypto';
import type { App } from './app.ts';
import { generateImage, type GeneratedImageOptions } from './lib/imageStorage.ts';
import type { SignInMethod } from './generated/prisma/client.ts';
import { prisma } from './lib/prisma.ts';
import { createSecureToken, hashSecureToken } from './lib/secureToken.ts';
import {
  BOOKS_SECTION,
  FUNKO_SECTION,
  GAMES_SECTION,
  LEGO_SECTION,
  MEDIA_SECTION,
  SECTION_REQUIRED_MESSAGE,
  STATUES_SECTION,
  type Section,
} from './lib/sections.ts';
import { SESSION_COOKIE_NAME } from './lib/sessionCookie.ts';
import type { BookFormat } from './modules/books/books.type.ts';
import type { ItemCondition } from './modules/collections/collections.type.ts';
import type { FunkoType } from './modules/funkos/funkos.type.ts';
import type { GameFormat } from './modules/games/games.type.ts';
import type { MediaFormat, MediaType } from './modules/media/media.type.ts';

let sequence = 0;

function nextName(prefix: string): string {
  sequence += 1;

  return `${prefix} ${String(sequence).padStart(3, '0')}`;
}

export async function createCategory(
  name = nextName('Category'),
  section: Section = FUNKO_SECTION,
): Promise<{ id: number; name: string }> {
  return prisma.category.create({ data: { section, name }, select: { id: true, name: true } });
}

export async function createSeries(
  name = nextName('Series'),
  section: Section = FUNKO_SECTION,
): Promise<{ id: number; name: string }> {
  return prisma.series.create({ data: { section, name }, select: { id: true, name: true } });
}

type FunkoOverrides = {
  name?: string;
  number?: string;
  categoryId?: number;
  seriesId?: number;
  type?: FunkoType;
  isChase?: boolean;
  exclusive?: string;
  barcode?: string | null;
};

export async function createFunko(
  overrides: FunkoOverrides = {},
): Promise<{ id: number; name: string; categoryId: number; seriesId: number }> {
  const categoryId = overrides.categoryId ?? (await createCategory()).id;
  const seriesId = overrides.seriesId ?? (await createSeries()).id;

  // A funko is a Funko-section entry with its details row.
  const entry = await prisma.entry.create({
    data: {
      section: FUNKO_SECTION,
      name: overrides.name ?? nextName('Funko'),
      categoryId,
      funkoDetails: {
        create: {
          number: overrides.number ?? String(sequence),
          seriesId,
          type: overrides.type ?? 'POP',
          isChase: overrides.isChase ?? false,
          exclusive: overrides.exclusive ?? '',
          barcode: overrides.barcode ?? null,
        },
      },
    },
    select: { id: true, name: true, categoryId: true },
  });

  return { ...entry, categoryId, seriesId };
}

// An entry of a section other than Funko: no funko details, so the funko routes must not see it.
export async function createOtherSectionEntry(name = nextName('Entry')): Promise<{ id: number; name: string }> {
  const category = await createCategory();

  return prisma.entry.create({
    data: { section: 'BOOKS', name, categoryId: category.id },
    select: { id: true, name: true },
  });
}

// A maker or a scale of the Statues section (the managed lists' tables).
export async function createMaker(name = nextName('Maker')): Promise<{ id: number; name: string }> {
  return prisma.maker.create({ data: { section: STATUES_SECTION, name }, select: { id: true, name: true } });
}

export async function createScale(
  name = nextName('Scale'),
  section: Section = STATUES_SECTION,
): Promise<{ id: number; name: string }> {
  return prisma.scale.create({ data: { section, name }, select: { id: true, name: true } });
}

type StatueOverrides = { name?: string; categoryId?: number | null; makerId?: number | null; scaleId?: number | null };

// A Statues-section entry with its details row. Only the name is required.
export async function createStatue(overrides: StatueOverrides = {}): Promise<{ id: number; name: string }> {
  return prisma.entry.create({
    data: {
      section: STATUES_SECTION,
      name: overrides.name ?? nextName('Statue'),
      categoryId: overrides.categoryId ?? null,
      statueDetails: { create: { makerId: overrides.makerId ?? null, scaleId: overrides.scaleId ?? null } },
    },
    select: { id: true, name: true },
  });
}

// A platform of the Games section (a managed list's table).
export async function createPlatform(
  name = nextName('Platform'),
  section: Section = GAMES_SECTION,
): Promise<{ id: number; name: string }> {
  return prisma.platform.create({ data: { section, name }, select: { id: true, name: true } });
}

type MediaTitleOverrides = {
  name?: string;
  categoryId?: number | null;
  type?: MediaType | null;
  format?: MediaFormat | null;
  year?: number | null;
};

// A Media-section entry (a title) with its details row. Only the name is required.
export async function createMediaTitle(overrides: MediaTitleOverrides = {}): Promise<{ id: number; name: string }> {
  return prisma.entry.create({
    data: {
      section: MEDIA_SECTION,
      name: overrides.name ?? nextName('Title'),
      categoryId: overrides.categoryId ?? null,
      mediaDetails: {
        create: {
          type: overrides.type ?? null,
          format: overrides.format ?? null,
          year: overrides.year ?? null,
        },
      },
    },
    select: { id: true, name: true },
  });
}

type GameOverrides = {
  name?: string;
  categoryId?: number | null;
  platformId?: number | null;
  format?: GameFormat | null;
  year?: number | null;
};

// A Games-section entry with its details row. Only the name is required.
export async function createGame(overrides: GameOverrides = {}): Promise<{ id: number; name: string }> {
  const { name, categoryId, platformId, format, year } = overrides;

  return prisma.entry.create({
    data: {
      section: GAMES_SECTION,
      name: name ?? nextName('Game'),
      categoryId: categoryId ?? null,
      gameDetails: { create: { platformId: platformId ?? null, format: format ?? null, year: year ?? null } },
    },
    select: { id: true, name: true },
  });
}

type LegoSetOverrides = {
  name?: string;
  categoryId?: number | null;
  setNumber?: string | null;
  pieceCount?: number | null;
  year?: number | null;
};

// A Lego-section entry with its details row. Only the name is required.
export async function createLegoSet(overrides: LegoSetOverrides = {}): Promise<{ id: number; name: string }> {
  const { name, categoryId, setNumber, pieceCount, year } = overrides;

  return prisma.entry.create({
    data: {
      section: LEGO_SECTION,
      name: name ?? nextName('Set'),
      categoryId: categoryId ?? null,
      legoDetails: { create: { setNumber: setNumber ?? null, pieceCount: pieceCount ?? null, year: year ?? null } },
    },
    select: { id: true, name: true },
  });
}

// An author of the Books section (a managed list's table).
export async function createAuthor(name = nextName('Author')): Promise<{ id: number; name: string }> {
  return prisma.author.create({ data: { section: BOOKS_SECTION, name }, select: { id: true, name: true } });
}

type BookOverrides = {
  name?: string;
  categoryId?: number | null;
  authorId?: number | null;
  seriesId?: number | null;
  isbn?: string | null;
  format?: BookFormat | null;
  volumeNumber?: number | null;
};

// A Books-section entry with its details row. Only the name is required.
export async function createBook(overrides: BookOverrides = {}): Promise<{ id: number; name: string }> {
  return prisma.entry.create({
    data: {
      section: BOOKS_SECTION,
      name: overrides.name ?? nextName('Book'),
      categoryId: overrides.categoryId ?? null,
      bookDetails: {
        create: {
          authorId: overrides.authorId ?? null,
          seriesId: overrides.seriesId ?? null,
          isbn: overrides.isbn ?? null,
          format: overrides.format ?? null,
          volumeNumber: overrides.volumeNumber ?? null,
        },
      },
    },
    select: { id: true, name: true },
  });
}

// A collection by that name in that section (Funko unless given). Every section's "Owned" (the default) and
// "Wishlist" are there from the migrations, so asking for one of those returns it, with the given fields applied. A
// default one moves the section's default flag here, as the API does.
export async function createCollection(
  overrides: { name?: string; section?: Section; isDefault?: boolean; notes?: string | null } = {},
): Promise<{ id: number; name: string }> {
  const name = overrides.name ?? nextName('Collection');
  const section = overrides.section ?? FUNKO_SECTION;

  if (overrides.isDefault) {
    await prisma.collection.updateMany({ where: { section, isDefault: true }, data: { isDefault: false } });
  }

  return prisma.collection.upsert({
    where: { section_name: { section, name } },
    create: { section, name, isDefault: overrides.isDefault ?? false, notes: overrides.notes ?? null },
    update: { isDefault: overrides.isDefault, notes: overrides.notes },
    select: { id: true, name: true },
  });
}

// A section's default collection ("Owned"), where a test's new entry puts its first copy (ADR 0005).
export async function defaultCollectionId(section: Section = FUNKO_SECTION): Promise<number> {
  const collection = await prisma.collection.findFirstOrThrow({
    where: { section, isDefault: true },
    select: { id: true },
  });

  return collection.id;
}

export async function createTag(
  name = nextName('Tag'),
  section: Section = FUNKO_SECTION,
): Promise<{ id: number; name: string }> {
  return prisma.tag.create({ data: { section, name }, select: { id: true, name: true } });
}

type ItemOverrides = {
  quantity?: number;
  condition?: ItemCondition | null;
  purchasePriceCents?: number | null;
  purchasedAt?: string | null;
  notes?: string | null;
  tagIds?: number[];
};

export async function createItem(
  collectionId: number,
  funkoId: number,
  overrides: ItemOverrides = {},
): Promise<{ id: number }> {
  const item = await prisma.collectionItem.create({
    data: {
      collectionId,
      entryId: funkoId,
      quantity: overrides.quantity ?? 1,
      condition: overrides.condition ?? null,
      purchasePriceCents: overrides.purchasePriceCents ?? null,
      purchasedAt: overrides.purchasedAt ?? null,
      notes: overrides.notes ?? null,
    },
    select: { id: true },
  });
  const tagIds = overrides.tagIds ?? [];

  if (tagIds.length > 0) {
    await prisma.collectionItemTag.createMany({ data: tagIds.map((tagId) => ({ collectionItemId: item.id, tagId })) });
  }

  return item;
}

type ImageOptions = Partial<GeneratedImageOptions>;

const DEFAULT_IMAGE_WIDTH = 64;
const DEFAULT_IMAGE_HEIGHT = 48;

// Drops a funko's image rows but leaves their files on disk: the state a crash between the two would leave.
export async function forgetImageRows(funkoId: number): Promise<void> {
  await prisma.entryImage.deleteMany({ where: { entryId: funkoId } });
}

// A generated image; `noise: true` makes it incompressible, for size-limit tests.
export async function makeImage(options: ImageOptions = {}): Promise<Buffer> {
  return generateImage({ width: DEFAULT_IMAGE_WIDTH, height: DEFAULT_IMAGE_HEIGHT, ...options });
}

export function toFormData(files: { buffer: Buffer; name?: string; field?: string }[]): FormData {
  const form = new FormData();

  for (const file of files) {
    form.append(file.field ?? 'file', new Blob([new Uint8Array(file.buffer)]), file.name ?? 'image.png');
  }

  return form;
}

const TEST_USER_NAME = 'Tester';
const RANDOM_ID_BYTES = 32;

type SignInOptions = {
  signedInAt?: Date;
  lastSeenAt?: Date;
  signInMethod?: SignInMethod;
};

export type SignedInClient = {
  userId: number;
  token: string;
  inject: (options: InjectOptions) => Promise<LightMyRequestResponse>;
};

// The one user, made once per database with no way to sign in (signIn() opens a session for it straight in the
// database).
async function findOrCreateTestUser(): Promise<{ id: number }> {
  const existing = await prisma.user.findFirst({ orderBy: { id: 'asc' }, select: { id: true } });

  if (existing) return existing;

  return prisma.user.create({
    data: { name: TEST_USER_NAME, webauthnUserId: randomBytes(RANDOM_ID_BYTES).toString('base64url') },
    select: { id: true },
  });
}

// A passkey row with a made-up key: enough for sessions to point at, it can't sign anything.
export async function createPasskeyRow(
  userId: number,
  name = nextName('Passkey'),
): Promise<{ id: number; credentialId: string }> {
  return prisma.passkey.create({
    data: {
      credentialId: randomBytes(RANDOM_ID_BYTES).toString('base64url'),
      userId,
      name,
      publicKey: randomBytes(RANDOM_ID_BYTES),
      counter: 0,
      transports: ['internal'],
      isSynced: true,
    },
    select: { id: true, credentialId: true },
  });
}

// A user with a live session, straight in the database (no passkey ceremony): `inject` sends its cookie.
// `signedInAt` / `lastSeenAt` backdate the session, for the "signed in recently" and timeout rules.
// `signInMethod` PASSWORD opens it without a passkey; PASSKEY (the default) makes a passkey row to open it.
export async function signIn(app: App, options: SignInOptions = {}): Promise<SignedInClient> {
  const user = await findOrCreateTestUser();

  const signInMethod = options.signInMethod ?? 'PASSKEY';
  const passkey = signInMethod === 'PASSKEY' ? await createPasskeyRow(user.id) : undefined;
  const token = createSecureToken();
  const signedInAt = options.signedInAt ?? new Date();
  const lastSeenAt = options.lastSeenAt ?? signedInAt;

  await prisma.session.create({
    data: {
      tokenHash: hashSecureToken(token),
      userId: user.id,
      signInMethod,
      passkeyId: passkey?.id ?? null,
      signedInAt,
      lastSeenAt,
    },
  });

  return {
    userId: user.id,
    token,
    inject: (injectOptions) =>
      app.inject({ ...injectOptions, cookies: { ...injectOptions.cookies, [SESSION_COOKIE_NAME]: token } }),
  };
}

// The answer to a request that names no section: a 400 whose one issue says to name one.
export function expectSectionRequired(response: LightMyRequestResponse) {
  expect(response.statusCode).toBe(400);
  expect(response.json()).toMatchObject({
    code: 'VALIDATION_ERROR',
    issues: [{ message: SECTION_REQUIRED_MESSAGE }],
  });
  expect(response.json<{ issues: unknown[] }>().issues).toHaveLength(1);
}
