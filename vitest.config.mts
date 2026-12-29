import path from 'node:path'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vitest/config'

/**
 * Unit and component tests. Two projects share these options:
 * - dom:  components and pages, rendered with React Testing Library in jsdom
 * - node: libraries, route handlers and content checks
 *
 * Production-build smoke tests live in vitest.e2e.config.mts.
 */
export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      '@': import.meta.dirname,
      // `server-only` throws outside a React Server Components bundle.
      'server-only': path.join(import.meta.dirname, 'test/stubs/server-only.ts'),
    },
  },
  test: {
    restoreMocks: true,
    unstubEnvs: true,
    unstubGlobals: true,
    projects: [
      {
        test: {
          name: 'dom',
          environment: 'jsdom',
          include: ['{app,components}/**/*.test.tsx'],
          setupFiles: ['./test/setup-dom.ts'],
        },
      },
      {
        test: {
          name: 'node',
          environment: 'node',
          include: ['{app,content,lib,scripts}/**/*.test.ts'],
        },
      },
    ],
    coverage: {
      provider: 'v8',
      include: ['{app,components,lib,scripts}/**/*.{ts,tsx}'],
      // The CLI wires tested modules to the terminal; the evals call real models.
      exclude: ['**/*.{test,stories}.{ts,tsx}', 'scripts/chat/{cli,eval}.ts'],
      reporter: ['text', 'html'],
      // A floor a little under current coverage, to catch untested additions.
      thresholds: { statements: 90, branches: 85, functions: 90, lines: 90 },
    },
  },
})
