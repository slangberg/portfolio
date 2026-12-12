import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'

import { expectNoA11yViolations } from '@/test/a11y'
import { Button } from './button'

describe('Button', () => {
  it('renders a button and handles clicks', async () => {
    const onClick = vi.fn()
    render(<Button onClick={onClick}>Save</Button>)

    await userEvent.click(screen.getByRole('button', { name: 'Save' }))

    expect(onClick).toHaveBeenCalledOnce()
  })

  it('does not fire when disabled', async () => {
    const onClick = vi.fn()
    render(
      <Button disabled onClick={onClick}>
        Save
      </Button>
    )

    await userEvent.click(screen.getByRole('button', { name: 'Save' }))

    expect(onClick).not.toHaveBeenCalled()
  })

  it('exposes variant and size for styling', () => {
    render(
      <Button variant="outline" size="sm">
        Small
      </Button>
    )

    const button = screen.getByRole('button')
    expect(button).toHaveAttribute('data-variant', 'outline')
    expect(button).toHaveAttribute('data-size', 'sm')
  })

  it('lets a passed class override the variant class it conflicts with', () => {
    render(<Button className="h-12">Tall</Button>)

    expect(screen.getByRole('button')).toHaveClass('h-12')
    expect(screen.getByRole('button')).not.toHaveClass('h-8')
  })

  it('renders its child instead of a button with asChild', () => {
    render(
      <Button asChild>
        <a href="/projects">Projects</a>
      </Button>
    )

    expect(screen.getByRole('link', { name: 'Projects' })).toHaveAttribute('data-slot', 'button')
    expect(screen.queryByRole('button')).not.toBeInTheDocument()
  })

  it('has no accessibility violations', async () => {
    const { container } = render(<Button aria-label="Close">×</Button>)

    await expectNoA11yViolations(container)
  })
})
