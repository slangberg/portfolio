import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'

import { expectNoA11yViolations } from '@/test/a11y'
import { Lightbox, LightboxClose, LightboxContent, LightboxTrigger } from './lightbox'

function Demo(props: { caption?: string; showCloseButton?: boolean }) {
  return (
    <Lightbox>
      <LightboxTrigger>Enlarge</LightboxTrigger>
      <LightboxContent
        src="/projects/pokedex.jpg"
        alt="The Pokédex app"
        width={1600}
        height={1000}
        {...props}
      />
    </Lightbox>
  )
}

const open = () => userEvent.click(screen.getByRole('button', { name: 'Enlarge' }))

describe('Lightbox', () => {
  it('renders nothing but the trigger until opened', () => {
    render(<Demo />)

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(screen.queryByRole('img')).not.toBeInTheDocument()
  })

  it('opens a dialog named after the image', async () => {
    render(<Demo />)

    await open()

    expect(screen.getByRole('dialog', { name: 'The Pokédex app' })).toBeInTheDocument()
    expect(screen.getByRole('img', { name: 'The Pokédex app' })).toHaveAttribute(
      'src',
      expect.stringContaining(encodeURIComponent('/projects/pokedex.jpg'))
    )
  })

  it('shows the caption when there is one', async () => {
    render(<Demo caption="pokedex-nextjs" />)

    await open()

    expect(screen.getByText('pokedex-nextjs').tagName).toBe('FIGCAPTION')
  })

  it('sizes the figure from the aspect ratio, capped at the image width', async () => {
    render(<Demo />)

    await open()

    const figure = screen.getByRole('img').closest('figure')!
    // jsdom simplifies calc((100dvh - 9rem) * 1.6) to 160dvh - 14.4rem.
    expect(figure.style.width).toContain('160dvh - 14.4rem')
    expect(figure.style.width).toContain('1600px')
  })

  it('closes with the close button and returns focus to the trigger', async () => {
    render(<Demo />)
    await open()

    await userEvent.click(screen.getByRole('button', { name: 'Close' }))

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Enlarge' })).toHaveFocus()
  })

  it('closes on Escape', async () => {
    render(<Demo />)
    await open()

    await userEvent.keyboard('{Escape}')

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })

  it('closes when the backdrop is clicked', async () => {
    render(<Demo />)
    await open()

    await userEvent.click(document.querySelector('[data-slot="lightbox-overlay"]')!)

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })

  it('can hide the close button', async () => {
    render(<Demo showCloseButton={false} />)

    await open()

    expect(screen.queryByRole('button', { name: 'Close' })).not.toBeInTheDocument()
  })

  it('reports open state and supports a custom close control', async () => {
    const onOpenChange = vi.fn()
    render(
      <Lightbox defaultOpen onOpenChange={onOpenChange}>
        <LightboxClose>Dismiss</LightboxClose>
      </Lightbox>
    )

    await userEvent.click(screen.getByRole('button', { name: 'Dismiss' }))

    expect(onOpenChange).toHaveBeenCalledWith(false)
  })

  it('has no accessibility violations when open', async () => {
    render(<Demo caption="Screenshot" />)
    await open()

    await expectNoA11yViolations(screen.getByRole('dialog'))
  })
})
