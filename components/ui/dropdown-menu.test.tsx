import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'

import { expectNoA11yViolations } from '@/test/a11y'
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuShortcut,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
} from './dropdown-menu'

function Demo({ onSelect = () => {}, onValueChange = () => {} }) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger>Options</DropdownMenuTrigger>
      <DropdownMenuContent>
        <DropdownMenuGroup>
          <DropdownMenuLabel>Actions</DropdownMenuLabel>
          <DropdownMenuItem onSelect={onSelect}>
            Rename <DropdownMenuShortcut>⌘R</DropdownMenuShortcut>
          </DropdownMenuItem>
          <DropdownMenuCheckboxItem checked>Show hidden</DropdownMenuCheckboxItem>
        </DropdownMenuGroup>
        <DropdownMenuSeparator />
        <DropdownMenuRadioGroup value="light" onValueChange={onValueChange}>
          <DropdownMenuRadioItem value="light">Light</DropdownMenuRadioItem>
          <DropdownMenuRadioItem value="dark">Dark</DropdownMenuRadioItem>
        </DropdownMenuRadioGroup>
        <DropdownMenuSub>
          <DropdownMenuSubTrigger>More</DropdownMenuSubTrigger>
          <DropdownMenuSubContent>
            <DropdownMenuItem>Archive</DropdownMenuItem>
          </DropdownMenuSubContent>
        </DropdownMenuSub>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

const open = () => userEvent.click(screen.getByRole('button', { name: 'Options' }))

describe('DropdownMenu', () => {
  it('opens a menu with checked state on its items', async () => {
    render(<Demo />)

    await open()

    expect(screen.getByRole('menu')).toBeInTheDocument()
    expect(screen.getByRole('menuitemradio', { name: 'Light' })).toBeChecked()
    expect(screen.getByRole('menuitemradio', { name: 'Dark' })).not.toBeChecked()
    expect(screen.getByRole('menuitemcheckbox', { name: 'Show hidden' })).toBeChecked()
  })

  it('runs an item and closes', async () => {
    const onSelect = vi.fn()
    render(<Demo onSelect={onSelect} />)
    await open()

    await userEvent.click(screen.getByRole('menuitem', { name: /Rename/ }))

    expect(onSelect).toHaveBeenCalledOnce()
    expect(screen.queryByRole('menu')).not.toBeInTheDocument()
  })

  it('reports radio selection', async () => {
    const onValueChange = vi.fn()
    render(<Demo onValueChange={onValueChange} />)
    await open()

    await userEvent.click(screen.getByRole('menuitemradio', { name: 'Dark' }))

    expect(onValueChange).toHaveBeenCalledWith('dark')
  })

  it('opens a submenu from the keyboard', async () => {
    render(<Demo />)
    await open()

    screen.getByRole('menuitem', { name: 'More' }).focus()
    await userEvent.keyboard('{ArrowRight}')

    expect(await screen.findByRole('menuitem', { name: 'Archive' })).toBeInTheDocument()
  })

  it('closes on Escape and returns focus to the trigger', async () => {
    render(<Demo />)
    await open()

    await userEvent.keyboard('{Escape}')

    expect(screen.queryByRole('menu')).not.toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Options' })).toHaveFocus()
  })

  it('has no accessibility violations when open', async () => {
    render(<Demo />)
    await open()

    await expectNoA11yViolations(screen.getByRole('menu'))
  })
})
