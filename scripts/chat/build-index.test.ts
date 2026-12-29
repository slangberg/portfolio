import { describe, expect, it, vi } from 'vitest'

import { buildIndex, chunkDocuments } from './build-index'
import type { Document } from '@/lib/chat/types'

const doc = (text: string): Document => ({ source: 's', title: 'T', text, format: 'text' })
const fakeEmbed = () => vi.fn(async (texts: string[]) => texts.map((t) => [t.length, 0.1234567]))

describe('chunkDocuments', () => {
  it('gives documents that share a source distinct ids', () => {
    expect(chunkDocuments([doc('a'), doc('b')]).map((c) => c.id)).toEqual(['s#0', 's#1'])
  })
})

describe('buildIndex', () => {
  it('embeds every chunk with its title and rounds vectors', async () => {
    const embed = fakeEmbed()

    const index = await buildIndex(chunkDocuments([doc('a'), doc('b')]), { model: 'm', embed })

    expect(embed).toHaveBeenCalledExactlyOnceWith(['T\n\na', 'T\n\nb'])
    expect(index.model).toBe('m')
    expect(index.chunks.map((c) => c.text)).toEqual(['a', 'b'])
    expect(index.chunks[0].embedding[1]).toBe(0.12346)
  })

  it('fails if embeddings are missing', async () => {
    await expect(
      buildIndex(chunkDocuments([doc('a')]), { model: 'm', embed: async () => [] })
    ).rejects.toThrow('Expected 1 embeddings')
  })
})
