import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'

import { ChatMessageList } from './chat-message-list'

describe('ChatMessageList', () => {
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
