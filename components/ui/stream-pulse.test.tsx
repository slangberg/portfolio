import { render } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'

import { StreamPulse } from './stream-pulse'

const animate = vi.fn(() => ({ playState: 'finished' }) as Animation)

afterEach(() => {
  animate.mockClear()
  delete (Element.prototype as Partial<Element>).animate
})

describe('StreamPulse', () => {
  it('pulses when the text changes', () => {
    Element.prototype.animate = animate
    const { rerender } = render(<StreamPulse text="" />)
    expect(animate).not.toHaveBeenCalled()

    rerender(<StreamPulse text="a" />)
    rerender(<StreamPulse text="ab" />)

    expect(animate).toHaveBeenCalledTimes(2)
  })

  it('stays still for reduced motion', () => {
    Element.prototype.animate = animate
    vi.spyOn(window, 'matchMedia').mockReturnValue({ matches: true } as MediaQueryList)

    render(<StreamPulse text="a" />)

    expect(animate).not.toHaveBeenCalled()
  })
})
