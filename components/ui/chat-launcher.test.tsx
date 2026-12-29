import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import { ChatLauncher } from './chat-launcher'

describe('ChatLauncher', () => {
  it('is a labelled button that opens a dialog', () => {
    render(<ChatLauncher label="Ask" />)

    expect(screen.getByRole('button', { name: 'Ask' })).toHaveAttribute('aria-haspopup', 'dialog')
  })
})
