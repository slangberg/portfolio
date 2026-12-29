import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import { ChatMessage } from './chat-message'

describe('ChatMessage', () => {
  it('shows a question as typed and an answer as markdown', async () => {
    render(
      <>
        <ChatMessage role="user" text="**as typed**" />
        <ChatMessage role="assistant" text="**formatted**" isStreaming />
      </>
    )

    expect(screen.getByText('**as typed**')).toBeInTheDocument()
    expect(await screen.findByText('formatted')).toBeInTheDocument()
  })
})
