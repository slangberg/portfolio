import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'

import { ChatPanel } from './chat-panel'

describe('ChatPanel', () => {
  it('pulses the header icon as the reply grows', () => {
    const animate = vi.fn()
    Element.prototype.animate = animate
    const panel = (text: string) => (
      <ChatPanel open onOpenChange={() => {}} title="Ask" description="About" footer="input" streamingText={text}>
        messages
      </ChatPanel>
    )
    const { rerender } = render(panel(''))

    rerender(panel('Sam'))

    expect(animate).toHaveBeenCalledOnce()
    delete (Element.prototype as Partial<Element>).animate
  })

  it('is a titled dialog that can be closed', async () => {
    const onOpenChange = vi.fn()
    render(
      <ChatPanel open onOpenChange={onOpenChange} title="Ask" description="About" footer="input">
        messages
      </ChatPanel>
    )

    expect(screen.getByRole('dialog', { name: 'Ask' })).toHaveAccessibleDescription('About')
    await userEvent.keyboard('{Escape}')

    expect(onOpenChange).toHaveBeenCalledWith(false)
  })
})
