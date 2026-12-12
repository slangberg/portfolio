import { describe, expect, it, vi } from 'vitest'

import { baseUrl, siteConfig } from '@/content/site'
import { getBlogPosts } from '@/lib/posts'
import { makePost } from '@/test/fixtures'
import robots from './robots'
import { GET } from './rss/route'
import sitemap from './sitemap'

vi.mock('@/lib/posts', () => ({ getBlogPosts: vi.fn() }))

describe('robots.txt', () => {
  it('allows everything and points at the sitemap', () => {
    expect(robots()).toEqual({ rules: [{ userAgent: '*' }], sitemap: `${baseUrl}/sitemap.xml` })
  })
})

describe('sitemap', () => {
  it('lists the nav pages and every post', () => {
    vi.mocked(getBlogPosts).mockReturnValue([makePost('hello')])

    const urls = sitemap().map((entry) => entry.url)

    expect(urls).toHaveLength(siteConfig.nav.length + 1)
    expect(urls).toContain(baseUrl)
    expect(urls).toContain(`${baseUrl}/blog/hello`)
  })
})

describe('RSS feed', () => {
  it('has an item per post with escaped text', async () => {
    vi.mocked(getBlogPosts).mockReturnValue([
      makePost('hello', { title: 'Tags <b> & "quotes"', publishedAt: '2026-03-15' }),
    ])

    const response = GET()
    const xml = await response.text()

    expect(response.headers.get('Content-Type')).toBe('text/xml')
    expect(xml).toContain('<title>Tags &lt;b&gt; &amp; &quot;quotes&quot;</title>')
    expect(xml).toContain(`<link>${baseUrl}/blog/hello</link>`)
    expect(xml).toContain('Sun, 15 Mar 2026')
  })
})
