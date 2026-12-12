import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import { Separator } from './separator'

describe('Separator', () => {
  it('is hidden from assistive technology by default', () => {
    render(<Separator data-testid="rule" />)

    expect(screen.queryByRole('separator')).not.toBeInTheDocument()
    expect(screen.getByTestId('rule')).toHaveAttribute('data-orientation', 'horizontal')
  })

  it('is announced, with its orientation, when not decorative', () => {
    render(<Separator decorative={false} orientation="vertical" />)

    expect(screen.getByRole('separator')).toHaveAttribute('aria-orientation', 'vertical')
  })
})
