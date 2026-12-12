import { act, render, screen } from '@testing-library/react'
import { hydrateRoot } from 'react-dom/client'
import { renderToString } from 'react-dom/server'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { PostDate } from './post-date'

beforeEach(() => {
  vi.useFakeTimers({ toFake: ['Date'] })
  vi.setSystemTime(new Date(2026, 11, 12, 12))
})
afterEach(() => {
  vi.useRealTimers()
})

describe('PostDate', () => {
  it('shows the age in the browser', () => {
    render(<PostDate date="2026-11-22" />)

    expect(screen.getByText('November 22, 2026 (20d ago)')).toHaveAttribute(
      'datetime',
      '2026-11-22'
    )
  })

  it('leaves the age out of the server HTML', () => {
    const html = renderToString(<PostDate date="2026-11-22" />)

    expect(html).toContain('>November 22, 2026</time>')
    expect(html).not.toContain('ago')
  })

  it('adds the age after hydration, using the clock at visit time', async () => {
    const container = document.body.appendChild(document.createElement('div'))
    container.innerHTML = renderToString(<PostDate date="2026-11-22" />)
    // Visited months after the page was built.
    vi.setSystemTime(new Date(2027, 2, 22, 12))
    const onRecoverableError = vi.fn()

    const root = await act(async () =>
      hydrateRoot(container, <PostDate date="2026-11-22" />, { onRecoverableError })
    )

    expect(container).toHaveTextContent('November 22, 2026 (4mo ago)')
    expect(onRecoverableError).not.toHaveBeenCalled()
    act(() => root.unmount())
    container.remove()
  })
})
