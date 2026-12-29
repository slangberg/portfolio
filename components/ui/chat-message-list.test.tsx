import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'

import { ChatMessageList } from './chat-message-list'

describe('ChatMessageList', () => {
  it('shows a question as typed and an answer as markdown', async () => {
    render(
      <ChatMessageList
        isStreaming
        suggestions={['A?']}
        messages={[
          { id: '1', role: 'user', text: '**as typed**' },
          { id: '2', role: 'assistant', text: '**formatted**' },
        ]}
      />
    )

    expect(screen.getByText('**as typed**')).toBeInTheDocument()
    expect(await screen.findByText('formatted')).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'A?' })).not.toBeInTheDocument()
  })

  it('offers starter questions while empty', async () => {
    const onSelect = vi.fn()
    render(<ChatMessageList suggestions={['A?']} onSelect={onSelect} />)

    await userEvent.click(screen.getByRole('button', { name: 'A?' }))

    expect(onSelect).toHaveBeenCalledWith('A?')
  })

  it('shows waiting, errors with retry, and announces replies', async () => {
    const onRetry = vi.fn()
    render(<ChatMessageList isWaiting error="Broke." onRetry={onRetry} announcement="Reply." />)

    await userEvent.click(screen.getByRole('button', { name: 'Try again' }))

    expect(onRetry).toHaveBeenCalledOnce()
    expect(screen.getByRole('status')).toHaveTextContent('Thinking')
    expect(screen.getByRole('alert')).toHaveTextContent('Broke.')
    expect(screen.getByText('Reply.')).toHaveAttribute('aria-live', 'polite')
  })
})
