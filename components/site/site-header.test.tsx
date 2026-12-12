import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { usePathname } from 'next/navigation'
import { ThemeProvider } from 'next-themes'
import { describe, expect, it, vi } from 'vitest'

import { siteConfig } from '@/content/site'
import { SiteHeader } from './site-header'

vi.mock('next/navigation', () => ({ usePathname: vi.fn() }))

function renderAt(pathname: string) {
  vi.mocked(usePathname).mockReturnValue(pathname)
  return render(
    <ThemeProvider attribute="class">
      <SiteHeader />
    </ThemeProvider>
  )
}

const currentLinks = () =>
  within(screen.getByRole('navigation', { name: 'Main' }))
    .getAllByRole('link')
    .filter((link) => link.getAttribute('aria-current') === 'page')
    .map((link) => link.textContent)

describe('SiteHeader', () => {
  it('links to every page in the nav config', () => {
    renderAt('/')
    const nav = screen.getByRole('navigation', { name: 'Main' })

    for (const { href, label } of siteConfig.nav) {
      expect(within(nav).getByRole('link', { name: label })).toHaveAttribute('href', href)
    }
  })

  it.each([
    ['/', 'Home'],
    ['/projects', 'Projects'],
    ['/blog/some-post', 'Blog'],
    ['/resume', 'Resume'],
  ])('marks the current page on %s', (pathname, label) => {
    renderAt(pathname)

    expect(currentLinks()).toEqual([label])
  })

  it('offers an email link', () => {
    renderAt('/')

    expect(screen.getByRole('link', { name: 'Get in touch' })).toHaveAttribute(
      'href',
      `mailto:${siteConfig.email}`
    )
  })

  it('opens the mobile menu and closes it after choosing a page', async () => {
    renderAt('/')
    await userEvent.click(screen.getByRole('button', { name: 'Open menu' }))
    const menu = screen.getByRole('navigation', { name: 'Mobile' })
    // jsdom can't navigate, so cancel the link's default action once React's
    // own handlers have run.
    window.addEventListener('click', (event) => event.preventDefault(), { once: true })

    await userEvent.click(within(menu).getByRole('link', { name: 'Blog' }))

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })
})
