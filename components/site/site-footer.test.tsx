import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import { TooltipProvider } from '@/components/ui/tooltip'
import { siteConfig } from '@/content/site'
import { SiteFooter } from './site-footer'
import { getSocialLinks } from './social-links'

describe('getSocialLinks', () => {
  it('skips links that are not configured', () => {
    const labels = getSocialLinks().map((link) => link.label)

    // content/site.ts leaves X empty.
    expect(labels).toEqual(['GitHub', 'LinkedIn', 'Email'])
  })

  it('can include the RSS feed', () => {
    expect(getSocialLinks({ rss: true }).at(-1)).toMatchObject({ label: 'RSS', href: '/rss' })
  })
})

describe('SiteFooter', () => {
  it('has contact actions, the UI kit link and social links', () => {
    render(
      <TooltipProvider>
        <SiteFooter />
      </TooltipProvider>
    )

    expect(screen.getByRole('link', { name: 'Email me' })).toHaveAttribute(
      'href',
      `mailto:${siteConfig.email}`
    )
    expect(screen.getByRole('link', { name: 'UI kit' })).toHaveAttribute('href', '/storybook')
    expect(screen.getByRole('link', { name: 'GitHub' })).toHaveAttribute('target', '_blank')
    expect(screen.getByRole('link', { name: 'RSS' })).not.toHaveAttribute('target')
  })
})
