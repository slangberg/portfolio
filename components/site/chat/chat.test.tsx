import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import { Chat } from './chat'
import ChatSession from './chat-session'

const reply = (text: string) =>
  new Response(
    [
      { type: 'text-start', id: '1' },
      { type: 'text-delta', id: '1', delta: text },
      { type: 'text-end', id: '1' },
    ]
      .map((part) => `data: ${JSON.stringify(part)}\n\n`)
      .join(''),
    { headers: { 'content-type': 'text/event-stream', 'x-vercel-ai-ui-message-stream': 'v1' } }
  )

const open = () =>
  render(<ChatSession open onOpenChange={() => {}} returnFocusRef={{ current: null }} />)

beforeEach(() => localStorage.clear())

describe('Chat', () => {
  it('loads the panel when the button is pressed', async () => {
    render(<Chat />)
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()

    await userEvent.click(screen.getByRole('button', { name: 'Ask about Sam' }))

    expect(await screen.findByRole('dialog', {}, { timeout: 5000 })).toBeInTheDocument()
  })
})

describe('ChatSession', () => {
  it('sends a suggested question and shows the streamed reply', async () => {
    const fetch = vi.fn<typeof globalThis.fetch>(async () => reply('Sam works at **Momentive**.'))
    vi.stubGlobal('fetch', fetch)
    open()

    await userEvent.click(screen.getByRole('button', { name: 'What is Pinscape?' }))

    expect(await screen.findByText('Momentive')).toBeInTheDocument()
    expect(JSON.parse(String(fetch.mock.calls[0][1]?.body)).messages).toHaveLength(1)
  })

  it('says so when the rate limit is hit', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => new Response('', { status: 429 })))
    open()

    await userEvent.type(screen.getByRole('textbox'), 'hi{Enter}')

    expect(await screen.findByRole('alert')).toHaveTextContent('wait a few minutes')
  })

  it('offers a retry when the request fails', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => new Response('no', { status: 503 })))
    open()

    await userEvent.type(screen.getByRole('textbox'), 'hi{Enter}')

    expect(await screen.findByRole('alert')).toHaveTextContent('Something went wrong')
    expect(screen.getByRole('button', { name: 'Try again' })).toBeInTheDocument()
  })
})
