import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'

import { Spotlight } from './spotlight'

describe('Spotlight', () => {
  it('tracks the pointer relative to its own box', () => {
    render(<Spotlight className="extra">Card</Spotlight>)
    const el = screen.getByText('Card')
    vi.spyOn(el, 'getBoundingClientRect').mockReturnValue({ left: 100, top: 40 } as DOMRect)

    // jsdom has no PointerEvent coordinates, so send a MouseEvent of that type.
    fireEvent(el, new MouseEvent('pointermove', { bubbles: true, clientX: 130, clientY: 95 }))

    expect(el.style.getPropertyValue('--x')).toBe('30px')
    expect(el.style.getPropertyValue('--y')).toBe('55px')
    expect(el).toHaveClass('spotlight', 'extra')
  })
})
