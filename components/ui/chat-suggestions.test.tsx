import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'

import { ChatSuggestions } from './chat-suggestions'

describe('ChatSuggestions', () => {
  it('sends the chosen question', async () => {
    const onSelect = vi.fn()
    render(<ChatSuggestions suggestions={['A?']} onSelect={onSelect} />)

    await userEvent.click(screen.getByRole('button', { name: 'A?' }))

    expect(onSelect).toHaveBeenCalledWith('A?')
  })
})
