import { describe, expect, it, vi } from 'vitest'

import { experience } from '@/content/resume'
import { chunkDocuments } from './build-index'
import { collectDocuments, fetchRepoDocument, localDocuments, readSourceList } from './sources'

const respond = (body: string, status = 200) =>
  vi.stubGlobal('fetch', vi.fn(async () => new Response(body, { status })))

describe('localDocuments', () => {
  it('covers every job, with unique chunk ids', () => {
    const chunks = chunkDocuments(localDocuments())

    for (const job of experience) {
      expect(chunks.some((c) => c.title.includes(job.company))).toBe(true)
    }
    expect(new Set(chunks.map((c) => c.id)).size).toBe(chunks.length)
  })
})

describe('repo documents', () => {
  it('fetches every listed file', async () => {
    respond('# Readme')

    const docs = await collectDocuments({ repos: { pinscape: ['README.md'] } })

    expect(docs.at(-1)).toMatchObject({
      source: 'repo:pinscape/README.md',
      url: 'https://github.com/slangberg/pinscape/blob/HEAD/README.md',
      text: '# Readme',
    })
  })

  it('fails when a file is missing', async () => {
    respond('', 404)

    await expect(fetchRepoDocument('r', 'a.md')).rejects.toThrow('404')
  })

  it('has a readable source list', () => {
    expect(readSourceList().repos.pinscape).toContain('README.md')
  })
})
