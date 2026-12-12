import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it } from 'vitest'

import { ThemeProvider } from './theme-provider'
import { ThemeToggle } from './theme-toggle'

function renderToggle() {
  render(
    <ThemeProvider attribute="class" defaultTheme="system" enableSystem>
      <ThemeToggle />
    </ThemeProvider>
  )
}

const choose = async (name: string) => {
  await userEvent.click(screen.getByRole('button', { name: 'Toggle theme' }))
  await userEvent.click(screen.getByRole('menuitemradio', { name }))
}

afterEach(() => {
  localStorage.clear()
  document.documentElement.className = ''
})

describe('ThemeToggle', () => {
  it('starts on the system theme', async () => {
    renderToggle()

    await userEvent.click(screen.getByRole('button', { name: 'Toggle theme' }))

    expect(screen.getByRole('menuitemradio', { name: 'System' })).toBeChecked()
  })

  it('switches the page theme and remembers it', async () => {
    renderToggle()

    await choose('Dark')
    expect(document.documentElement).toHaveClass('dark')
    expect(localStorage.getItem('theme')).toBe('dark')

    await choose('Light')
    expect(document.documentElement).not.toHaveClass('dark')
  })
})
