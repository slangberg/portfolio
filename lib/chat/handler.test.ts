import { simulateReadableStream } from 'ai'
import { MockLanguageModelV4 } from 'ai/test'
import { describe, expect, it, vi } from 'vitest'

import { handleChat } from './handler'
import { REFUSAL } from './prompt'
import type { retrieve } from './retrieve'

const index = { model: 'm', chunks: [] }
const match = { id: 'a', source: 's', title: 'Skills', text: 'React', hash: 'h', embedding: [], score: 1 }

const request = (...questions: string[]) =>
  new Request('http://test/api/chat', {
    method: 'POST',
    body: JSON.stringify({
      messages: questions.map((text) => ({ role: 'user', parts: [{ type: 'text', text }] })),
    }),
  })

const mockModel = () =>
  new MockLanguageModelV4({
    doStream: async () => ({
      stream: simulateReadableStream({
        chunks: [
          { type: 'text-start' as const, id: '1' },
          { type: 'text-delta' as const, id: '1', delta: 'Sam knows React.' },
          { type: 'text-end' as const, id: '1' },
          {
            type: 'finish' as const,
            finishReason: { unified: 'stop' as const, raw: undefined },
            usage: {
              inputTokens: { total: 1, noCache: 1, cacheRead: undefined, cacheWrite: undefined },
              outputTokens: { total: 1, text: 1, reasoning: undefined },
            },
          },
        ],
      }),
    }),
  })

const found = () => vi.fn<typeof retrieve>(async () => [match])
const nothing = () => vi.fn<typeof retrieve>(async () => [])

describe('handleChat', () => {
  it('streams an answer grounded in the matches', async () => {
    const model = mockModel()

    const response = await handleChat(request('Does Sam know React?'), { index, model, search: found() })

    expect(await response.text()).toContain('Sam knows React.')
    expect(JSON.stringify(model.doStreamCalls[0].prompt)).toContain('## Skills')
  })

  it('refuses without calling the model when nothing matches', async () => {
    const model = mockModel()

    const response = await handleChat(request('lasagna?'), { index, model, search: nothing() })

    expect(await response.text()).toContain(REFUSAL)
    expect(model.doStreamCalls).toHaveLength(0)
  })

  it('answers a greeting that matches nothing', async () => {
    const model = mockModel()

    await (await handleChat(request('hello'), { index, model, search: nothing() })).text()

    expect(model.doStreamCalls).toHaveLength(1)
  })

  it('searches with the earlier question only for a follow-up', async () => {
    const search = nothing()

    await handleChat(request('What is Pinscape?', 'tell me more about that'), { index, search })
    await handleChat(request('What is Pinscape?', 'How do I make lasagna?'), { index, search })

    expect(search.mock.calls.map(([query]) => query)).toEqual([
      'What is Pinscape?\ntell me more about that',
      'How do I make lasagna?',
    ])
  })

  it('returns 400 for a bad request and 503 when search fails', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {})
    const bad = new Request('http://test/api/chat', { method: 'POST', body: 'nope' })
    const search = vi.fn<typeof retrieve>(async () => {
      throw new Error('down')
    })

    expect((await handleChat(bad, { index })).status).toBe(400)
    expect((await handleChat(request('q'), { index, search })).status).toBe(503)
  })
})
