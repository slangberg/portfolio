import { render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'

import {
  Avatar,
  AvatarBadge,
  AvatarFallback,
  AvatarGroup,
  AvatarGroupCount,
  AvatarImage,
} from './avatar'

/** jsdom never loads images, so fake one that is already loaded. */
function stubLoadedImages() {
  vi.stubGlobal(
    'Image',
    class {
      complete = true
      naturalWidth = 64
      src = ''
      addEventListener() {}
      removeEventListener() {}
    }
  )
}

describe('Avatar', () => {
  it('shows the fallback while the image is not available', () => {
    render(
      <Avatar>
        <AvatarImage src="/avatar.jpg" alt="Sam" />
        <AvatarFallback>SL</AvatarFallback>
      </Avatar>
    )

    expect(screen.getByText('SL')).toBeInTheDocument()
    expect(screen.queryByRole('img')).not.toBeInTheDocument()
  })

  it('swaps the fallback for the image once it has loaded', async () => {
    stubLoadedImages()
    render(
      <Avatar>
        <AvatarImage src="/avatar.jpg" alt="Sam" />
        <AvatarFallback>SL</AvatarFallback>
      </Avatar>
    )

    expect(await screen.findByRole('img', { name: 'Sam' })).toHaveAttribute('src', '/avatar.jpg')
    expect(screen.queryByText('SL')).not.toBeInTheDocument()
  })

  it('supports sizes, a status badge and grouping', () => {
    render(
      <AvatarGroup data-testid="group">
        <Avatar size="lg" data-testid="avatar">
          <AvatarFallback>A</AvatarFallback>
          <AvatarBadge data-testid="badge" />
        </Avatar>
        <AvatarGroupCount>+3</AvatarGroupCount>
      </AvatarGroup>
    )

    expect(screen.getByTestId('avatar')).toHaveAttribute('data-size', 'lg')
    expect(screen.getByTestId('badge')).toHaveAttribute('data-slot', 'avatar-badge')
    expect(screen.getByText('+3')).toHaveAttribute('data-slot', 'avatar-group-count')
  })
})
