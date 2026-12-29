import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'

import { isAllowedLink, Markdown } from './markdown'

const allowed = ['https://github.com/slangberg', 'mailto:a@b.com']

describe('isAllowedLink', () => {
  it.each(['/projects', 'https://github.com/slangberg', 'https://github.com/slangberg/pinscape', 'mailto:a@b.com'])(
    'allows %s',
    (href) => expect(isAllowedLink(href, allowed)).toBe(true)
  )

  it.each([
    '//evil.com',
    '/\\evil.com',
    'https://github.com/slangberg-evil',
    'https://github.com.evil.com/slangberg',
    'http://github.com/slangberg',
    'https://github.com/slangberg/../other',
    'mailto:x@y.com',
    'javascript:alert(1)',
    'not a url',
  ])('blocks %s', (href) => expect(isAllowedLink(href, allowed)).toBe(false))
})

describe('Markdown', () => {
  it('renders markdown, keeping only allowed links', async () => {
    render(
      <Markdown allowedLinks={allowed}>
        {'**Bold** [repo](https://github.com/slangberg/x) [bad](https://example.com) ![i](https://example.com/x.png) <button>raw</button>'}
      </Markdown>
    )

    expect(await screen.findByRole('link', { name: 'repo' })).toHaveAttribute('target', '_blank')
    expect(screen.queryByRole('link', { name: 'bad' })).not.toBeInTheDocument()
    expect(screen.queryByRole('img')).not.toBeInTheDocument()
    expect(screen.queryByRole('button')).not.toBeInTheDocument()
    expect(screen.getByText('Bold')).toBeInTheDocument()
  })

  it('reports when a site link is followed', async () => {
    const onNavigate = vi.fn()
    render(<Markdown onNavigate={onNavigate}>[projects](/projects)</Markdown>)

    await userEvent.click(await screen.findByRole('link', { name: 'projects' }))

    expect(onNavigate).toHaveBeenCalledOnce()
  })
})
