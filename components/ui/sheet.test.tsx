import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'

import { expectNoA11yViolations } from '@/test/a11y'
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from './sheet'

function Demo({ side }: { side?: 'left' | 'right' }) {
  return (
    <Sheet>
      <SheetTrigger>Open</SheetTrigger>
      <SheetContent side={side}>
        <SheetHeader>
          <SheetTitle>Settings</SheetTitle>
          <SheetDescription>Adjust your preferences.</SheetDescription>
        </SheetHeader>
        <SheetFooter>
          <SheetClose>Done</SheetClose>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  )
}

const open = () => userEvent.click(screen.getByRole('button', { name: 'Open' }))

describe('Sheet', () => {
  it('opens a named, described dialog on the right by default', async () => {
    render(<Demo />)

    await open()

    const dialog = screen.getByRole('dialog', { name: 'Settings' })
    expect(dialog).toHaveAccessibleDescription('Adjust your preferences.')
    expect(dialog).toHaveAttribute('data-side', 'right')
  })

  it('can slide in from another side', async () => {
    render(<Demo side="left" />)

    await open()

    expect(screen.getByRole('dialog')).toHaveAttribute('data-side', 'left')
  })

  it.each(['Close', 'Done'])('closes with the %s button', async (name) => {
    render(<Demo />)
    await open()

    await userEvent.click(screen.getByRole('button', { name }))

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })

  it('closes on Escape and returns focus to the trigger', async () => {
    render(<Demo />)
    await open()

    await userEvent.keyboard('{Escape}')

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Open' })).toHaveFocus()
  })

  it('has no accessibility violations when open', async () => {
    render(<Demo />)
    await open()

    await expectNoA11yViolations(screen.getByRole('dialog'))
  })
})
