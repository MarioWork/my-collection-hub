import { execFile } from 'node:child_process';
import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { promisify } from 'node:util';

const run = promisify(execFile);

const ENV_MODULE = join(import.meta.dirname, 'env.ts');
const DATABASE_URL = 'postgresql://collectionhub@db:5432/collectionhub';
// Prints the URL env.ts settled on, from a fresh process (env.ts reads its variables once, at import).
const PRINT_URL = `const { env } = await import(${JSON.stringify(ENV_MODULE)}); console.log(env.DATABASE_URL);`;

let folder: string;

beforeEach(async () => {
  folder = await mkdtemp(join(tmpdir(), 'collectionhub-env-'));
});

afterEach(async () => {
  await rm(folder, { recursive: true, force: true });
});

// Only the variables given: the child never sees this process's environment.
function printDatabaseUrl(variables: Record<string, string>) {
  return run(process.execPath, ['--input-type=module', '-e', PRINT_URL], {
    env: { NODE_ENV: 'test', DATABASE_URL, ...variables },
  });
}

describe('DATABASE_PASSWORD_FILE', () => {
  it('puts the trimmed password into DATABASE_URL when the file is named', async () => {
    const passwordFile = join(folder, 'postgres-password');
    await writeFile(passwordFile, 'a1b2c3\n');

    const { stdout } = await printDatabaseUrl({ DATABASE_PASSWORD_FILE: passwordFile });

    expect(stdout.trim()).toBe('postgresql://collectionhub:a1b2c3@db:5432/collectionhub');
  });

  it('keeps DATABASE_URL as it is when no file is named', async () => {
    const { stdout } = await printDatabaseUrl({});

    expect(stdout.trim()).toBe(DATABASE_URL);
  });

  it('stops the process with a message when the file cannot be read', async () => {
    const result = printDatabaseUrl({ DATABASE_PASSWORD_FILE: join(folder, 'missing') });

    await expect(result).rejects.toMatchObject({ code: 1 });
    await expect(result).rejects.toHaveProperty(
      'stderr',
      expect.stringContaining('DATABASE_PASSWORD_FILE could not be read') as string,
    );
  });
});
