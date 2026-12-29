import { describe, expect, inject, it } from 'vitest'

import { getBlogPosts } from '../../lib/posts'

const baseUrl = inject('baseUrl')
const get = (path: string) => fetch(`${baseUrl}${path}`, { redirect: 'manual' })

const pages = [
  ['/', 'Design systems and interfaces'],
  ['/projects', 'Selected work and side projects'],
  ['/blog', 'Notes and essays'],
  ['/resume', 'Experience'],
]

describe('pages', () => {
  it.each(pages)('%s renders inside the layout', async (path, text) => {
    const response = await get(path)
    const html = await response.text()

    expect(response.status).toBe(200)
    expect(html).toContain(text)
    expect(html).toContain('<html lang="en"')
    expect(html).toContain('aria-label="Main"')
    expect(html).toContain('</footer>')
  })

  it.each(getBlogPosts().map((post) => post.slug))('/blog/%s renders its MDX', async (slug) => {
    const response = await get(`/blog/${slug}`)
    const html = await response.text()

    expect(response.status).toBe(200)
    expect(html).toContain('application/ld+json')
    expect(html).toMatch(/<h2 id="[\w-]+"/)
    // The post's age is added in the browser, so it can't go stale in the build.
    expect(html).not.toMatch(/(\d+(d|mo|y) ago|\(Today\))/)
  })

  it.each(['/nope', '/blog/nope'])('%s is a 404', async (path) => {
    expect((await get(path)).status).toBe(404)
  })

  it('has no broken internal links', async () => {
    const links = new Set<string>()
    for (const [path] of pages) {
      const html = await (await get(path)).text()
      for (const [, href] of html.matchAll(/<a [^>]*href="(\/[^"#]*)"/g)) links.add(href)
    }
    // Storybook is a separate static build; its redirect is checked below.
    links.delete('/storybook')

    const statuses = await Promise.all(
      [...links].map(async (href) => [href, (await get(href)).status])
    )

    expect(links.size).toBeGreaterThan(3)
    expect(statuses.filter(([, status]) => status !== 200)).toEqual([])
  })
})

describe('feeds, images and redirects', () => {
  it.each([
    ['/rss', '<rss version="2.0">'],
    ['/sitemap.xml', '<urlset'],
    ['/robots.txt', 'Sitemap:'],
  ])('serves %s', async (path, text) => {
    const response = await get(path)

    expect(response.status).toBe(200)
    expect(await response.text()).toContain(text)
  })

  it('generates Open Graph images', async () => {
    const response = await get('/og?title=Smoke%20test')

    expect(response.headers.get('content-type')).toBe('image/png')
    expect((await response.arrayBuffer()).byteLength).toBeGreaterThan(1000)
  })

  it('redirects /storybook to the static build', async () => {
    const response = await get('/storybook')

    expect(response.status).toBe(307)
    expect(response.headers.get('location')).toBe('/storybook/index.html')
  })
})

describe('chat', () => {
  // Rejected before any model call, so this needs no API key. A deployed site
  // answers 403, because BotID turns the test away first.
  it('rejects a bad request', async () => {
    const response = await fetch(`${baseUrl}/api/chat`, { method: 'POST', body: '{}' })

    expect([400, 403]).toContain(response.status)
  })
})
