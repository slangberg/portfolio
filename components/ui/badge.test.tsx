import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import { Badge } from './badge'

describe('Badge', () => {
  it('renders a span with the default variant', () => {
    render(<Badge>New</Badge>)

    const badge = screen.getByText('New')
    expect(badge.tagName).toBe('SPAN')
    expect(badge).toHaveAttribute('data-variant', 'default')
  })

  it('applies the chosen variant', () => {
    render(<Badge variant="outline">Outline</Badge>)

    expect(screen.getByText('Outline')).toHaveAttribute('data-variant', 'outline')
  })

  it('can render as a link', () => {
    render(
      <Badge asChild>
        <a href="/tags/react">React</a>
      </Badge>
    )

    expect(screen.getByRole('link', { name: 'React' })).toHaveAttribute('data-slot', 'badge')
  })
})
