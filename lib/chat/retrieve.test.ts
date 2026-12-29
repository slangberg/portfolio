import { describe, expect, it, vi } from 'vitest'

import { rank, retrieve, searchQuery } from './retrieve'
import type { ChatIndex } from './types'

const chunk = (id: string, embedding: number[]) => ({
  id,
  source: 's',
  title: id,
  text: id,
  hash: id,
  embedding,
})
const index: ChatIndex = {
  model: 'm',
  chunks: [chunk('far', [0, 1]), chunk('near', [1, 0]), chunk('mid', [1, 1])],
}

describe('searchQuery', () => {
  it('uses the last two questions', () => {
    expect(searchQuery(['a', 'b', 'c'])).toBe('b\nc')
  })
})

describe('rank', () => {
  it('orders by similarity, applying the threshold and limit', () => {
    expect(rank([1, 0], index, { minScore: 0.5 }).map((m) => m.id)).toEqual(['near', 'mid'])
    expect(rank([1, 0], index, { topK: 1 }).map((m) => m.id)).toEqual(['near'])
  })
})

describe('retrieve', () => {
  it('embeds the query with the model that built the index', async () => {
    const embedQuery = vi.fn(async () => [0, 1])

    const [best] = await retrieve('q', index, { embedQuery })

    expect(embedQuery).toHaveBeenCalledWith('q', 'm')
    expect(best.id).toBe('far')
  })

  it('returns nothing, without embedding, for a blank query or empty index', async () => {
    const embedQuery = vi.fn(async () => [1, 0])

    expect(await retrieve('  ', index, { embedQuery })).toEqual([])
    expect(await retrieve('q', { model: 'm', chunks: [] }, { embedQuery })).toEqual([])
    expect(embedQuery).not.toHaveBeenCalled()
  })
})
