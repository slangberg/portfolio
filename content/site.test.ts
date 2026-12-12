import { beforeEach, describe, expect, it, vi } from 'vitest'

// The base URL is resolved when the module loads, so import it fresh each time.
const loadBaseUrl = async () => (await import('./site')).baseUrl

describe('baseUrl', () => {
  beforeEach(() => {
    vi.resetModules()
    vi.stubEnv('NEXT_PUBLIC_SITE_URL', '')
    vi.stubEnv('VERCEL_PROJECT_PRODUCTION_URL', '')
  })

  it('defaults to localhost', async () => {
    expect(await loadBaseUrl()).toBe('http://localhost:3000')
  })

  it("uses Vercel's production domain", async () => {
    vi.stubEnv('VERCEL_PROJECT_PRODUCTION_URL', 'example.vercel.app')

    expect(await loadBaseUrl()).toBe('https://example.vercel.app')
  })

  it('prefers an explicit site URL', async () => {
    vi.stubEnv('VERCEL_PROJECT_PRODUCTION_URL', 'example.vercel.app')
    vi.stubEnv('NEXT_PUBLIC_SITE_URL', 'https://example.dev')

    expect(await loadBaseUrl()).toBe('https://example.dev')
  })
})
