import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    globals: true,
    environment: 'node',
    restoreMocks: true,
    // Every test talks to a real Postgres, a dozen round trips or more, with a file per worker in parallel. Under a
    // busy machine the slower ones take 3 to 4 s, close to Vitest's 5 s default, so a load spike failed one at random.
    testTimeout: 15_000,
    include: ['src/**/*.test.ts'],
    // One migrated template database per run; setupTests.ts loads .env.test and gives each test file its own copy.
    globalSetup: ['src/testGlobalSetup.ts'],
    setupFiles: ['src/setupTests.ts'],
  },
});
