import { readFileSync } from 'node:fs';
import { z } from 'zod';

const DEFAULT_UPLOADS_DIR = './data/uploads';
// 5 MB per image. The web app shrinks images to 2000 px JPEGs before upload, so this only stops odd cases.
const BYTES_PER_MEGABYTE = 1024 * 1024;
const DEFAULT_MAX_IMAGE_BYTES = 5 * BYTES_PER_MEGABYTE;
const DEFAULT_MAX_IMAGES_PER_ENTRY = 10;
const DEFAULT_IMAGE_LARGE_PX = 2000;
const DEFAULT_IMAGE_MEDIUM_PX = 1200;
const DEFAULT_IMAGE_SMALL_PX = 480;
const DEFAULT_APP_ORIGIN = 'http://localhost:5173';
const HTTPS_PROTOCOL = 'https:';

const EnvSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  LOG_LEVEL: z.enum(['fatal', 'error', 'warn', 'info', 'debug', 'trace', 'silent']).default('info'),
  PORT: z.coerce.number().int().min(0).max(65535).default(3000),
  // A PostgreSQL URL: postgresql://user:password@host:5432/database.
  DATABASE_URL: z.url({ protocol: /^postgres(ql)?$/ }),
  // Optional: a file holding the database password, put into DATABASE_URL at start-up. Docker Compose uses it (the
  // init service makes the password), so the password is never written into compose.yaml or a .env.
  DATABASE_PASSWORD_FILE: z.string().min(1).optional(),
  // How many reverse proxies sit in front of the API: 1 behind Caddy, 0 when it is reached directly. Fastify then
  // reads the client address from X-Forwarded-For, so rate limits count each device instead of the proxy.
  TRUST_PROXY_HOPS: z.coerce.number().int().min(0).default(0),
  // The one address the app is opened at (scheme + host + port). Passkeys are bound to its host name for good, and
  // writes are only accepted from this origin. https in production; http://localhost:5173 in dev.
  APP_ORIGIN: z.url().default(DEFAULT_APP_ORIGIN),
  // Comma-separated list of allowed browser origins; never `*`. Empty (the default) turns CORS off: the app is
  // same-origin in production (Caddy) and in dev (the Vite proxy), so only a separate client would need it.
  CORS_ORIGINS: z
    .string()
    .default('')
    .transform((value) =>
      value
        .split(',')
        .map((origin) => origin.trim())
        .filter(Boolean),
    )
    .pipe(z.array(z.url())),
  // Where uploaded images live. The Docker volume mounts over it.
  UPLOADS_DIR: z.string().min(1).default(DEFAULT_UPLOADS_DIR),
  MAX_IMAGE_BYTES: z.coerce.number().int().positive().default(DEFAULT_MAX_IMAGE_BYTES),
  MAX_IMAGES_PER_ENTRY: z.coerce.number().int().positive().default(DEFAULT_MAX_IMAGES_PER_ENTRY),
  // Longest side of each generated size, in pixels.
  IMAGE_LARGE_PX: z.coerce.number().int().positive().default(DEFAULT_IMAGE_LARGE_PX),
  IMAGE_MEDIUM_PX: z.coerce.number().int().positive().default(DEFAULT_IMAGE_MEDIUM_PX),
  IMAGE_SMALL_PX: z.coerce.number().int().positive().default(DEFAULT_IMAGE_SMALL_PX),
});

export type Env = z.infer<typeof EnvSchema>;

// Passkeys and Secure cookies need https; only a local dev server may use plain http.
const EnvSchemaWithRules = EnvSchema.refine(
  (value) => value.NODE_ENV !== 'production' || new URL(value.APP_ORIGIN).protocol === HTTPS_PROTOCOL,
  { message: 'APP_ORIGIN must be https in production', path: ['APP_ORIGIN'] },
);

const parsed = EnvSchemaWithRules.safeParse(process.env);

if (!parsed.success) {
  // The logger depends on env, so this is the one place console is allowed.
  console.error('Invalid environment:\n' + z.prettifyError(parsed.error));
  process.exit(1);
}

// The URL with the file's password in it, or the URL as it is when no file is named.
function databaseUrlWithPassword(databaseUrl: string, passwordFile: string | undefined): string {
  if (!passwordFile) return databaseUrl;

  const url = new URL(databaseUrl);

  url.password = encodeURIComponent(readFileSync(passwordFile, 'utf8').trim());

  return url.toString();
}

function readDatabaseUrl(config: Env): string {
  try {
    return databaseUrlWithPassword(config.DATABASE_URL, config.DATABASE_PASSWORD_FILE);
  } catch (error: unknown) {
    const reason = error instanceof Error ? error.message : 'unreadable';

    // As above: no logger yet.
    console.error(`Invalid environment: DATABASE_PASSWORD_FILE could not be read (${reason})`);
    process.exit(1);
  }
}

export const env: Readonly<Env> = Object.freeze({ ...parsed.data, DATABASE_URL: readDatabaseUrl(parsed.data) });
