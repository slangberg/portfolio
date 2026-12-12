import { defineConfig } from 'vitest/config'

/**
 * Smoke tests against a production build: they cover what unit tests can't,
 * such as async Server Components, the root layout, redirects and OG images.
 * Set SMOKE_BASE_URL to test a running site instead of building one.
 */
export default defineConfig({
  test: {
    include: ['test/e2e/**/*.test.ts'],
    environment: 'node',
    globalSetup: './test/e2e/global-setup.ts',
    testTimeout: 30_000,
  },
})
