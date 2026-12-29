import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'

import { ChatInput } from './chat-input'

const box = () => screen.getByRole('textbox', { name: 'Your question' })

describe('ChatInput', () => {
  it('sends on Enter and keeps Shift+Enter for new lines', async () => {
    const onSend = vi.fn()
    render(<ChatInput onSend={onSend} />)

    await userEvent.type(box(), 'one{Shift>}{Enter}{/Shift}two{Enter}')

    expect(onSend).toHaveBeenCalledExactlyOnceWith('one\ntwo')
    expect(box()).toHaveValue('')
  })

  it('does not send a blank question, or while busy', async () => {
    const onSend = vi.fn()
    const onStop = vi.fn()
    const { rerender } = render(<ChatInput onSend={onSend} />)
    await userEvent.type(box(), '   {Enter}')

    rerender(<ChatInput onSend={onSend} onStop={onStop} isBusy />)
    await userEvent.type(box(), 'q{Enter}')
    await userEvent.click(screen.getByRole('button', { name: 'Stop' }))

    expect(onSend).not.toHaveBeenCalled()
    expect(onStop).toHaveBeenCalledOnce()
  })

  it('always shows how many questions are left', () => {
    render(<ChatInput onSend={() => {}} remaining={30} />)

    expect(screen.getByText('30 questions left')).toBeInTheDocument()
    expect(screen.queryByRole('status')).not.toBeInTheDocument()
  })

  it('counts down and then closes', () => {
    const { rerender } = render(<ChatInput onSend={() => {}} remaining={1} />)
    expect(screen.getByRole('status')).toHaveTextContent('1 question left')

    rerender(<ChatInput onSend={() => {}} remaining={0} contactHref="mailto:a@b.com" />)

    expect(box()).toBeDisabled()
    expect(screen.getByRole('link')).toHaveAttribute('href', 'mailto:a@b.com')
  })
})
