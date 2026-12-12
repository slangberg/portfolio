import fs from 'node:fs'
import { describe, expect, it, vi } from 'vitest'

import { getBlogPost, getBlogPosts } from './posts'

function stubPosts(files: Record<string, string>) {
  vi.spyOn(fs, 'existsSync').mockReturnValue(true)
  vi.spyOn(fs, 'readdirSync').mockReturnValue(Object.keys(files) as never)
  vi.spyOn(fs, 'readFileSync').mockImplementation(
    (file) => files[String(file).split('/').at(-1)!]
  )
}

const post = (frontmatter: string, body = 'Body') => `---\n${frontmatter}\n---\n\n${body}\n`

describe('getBlogPosts', () => {
  it('returns nothing when there is no posts folder', () => {
    vi.spyOn(fs, 'existsSync').mockReturnValue(false)

    expect(getBlogPosts()).toEqual([])
  })

  it('reads frontmatter, including quotes, colons and tags', () => {
    stubPosts({
      'hello.mdx': post(
        "title: 'Hello: again'\npublishedAt: '2026-01-02'\nsummary: \"A summary\"\ntags: [One, 'Two']"
      ),
    })

    expect(getBlogPosts()).toEqual([
      {
        slug: 'hello',
        content: 'Body',
        metadata: {
          title: 'Hello: again',
          publishedAt: '2026-01-02',
          summary: 'A summary',
          tags: ['One', 'Two'],
        },
      },
    ])
  })

  it('lists only .mdx files, newest first', () => {
    stubPosts({
      'old.mdx': post("publishedAt: '2025-01-01'"),
      'new.mdx': post("publishedAt: '2026-01-01'"),
      'notes.md': post("publishedAt: '2027-01-01'"),
    })

    expect(getBlogPosts().map((p) => p.slug)).toEqual(['new', 'old'])
    expect(getBlogPost('old')?.slug).toBe('old')
    expect(getBlogPost('notes')).toBeUndefined()
  })
})
