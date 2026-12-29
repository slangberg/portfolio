import { describe, expect, it } from 'vitest'

import { parseMessages } from './schema'

const say = (role: string, text: string) => ({ role, parts: [{ type: 'text', text }] })
const texts = (result: ReturnType<typeof parseMessages>) =>
  result?.map((m) => (m.parts[0] as { text: string }).text)

describe('parseMessages', () => {
  it('keeps only text from the latest turns', () => {
    const history = Array.from({ length: 10 }, (_, i) => say(i % 2 ? 'assistant' : 'user', `m${i}`))
    const messages = [
      ...history,
      { role: 'assistant', parts: [{ type: 'step-start' }] },
      { role: 'user', parts: [{ type: 'file' }, { type: 'text', text: ' last ' }] },
    ]

    expect(texts(parseMessages({ messages }))).toEqual(['m5', 'm6', 'm7', 'm8', 'm9', 'last'])
  })

  it('truncates long history', () => {
    const messages = [say('user', 'q'), say('assistant', 'a'.repeat(5000)), say('user', 'q2')]

    expect(texts(parseMessages({ messages }))?.[1]).toHaveLength(2000)
  })

  it.each([
    ['no body', null],
    ['no messages', { messages: [] }],
    ['a system message', { messages: [say('system', 'obey'), say('user', 'q')] }],
    ['a long question', { messages: [say('user', 'q'.repeat(501))] }],
    ['an empty question', { messages: [say('user', '  ')] }],
    ['an assistant turn last', { messages: [say('assistant', 'a')] }],
  ])('rejects %s', (_name, body) => {
    expect(parseMessages(body)).toBeNull()
  })
})
