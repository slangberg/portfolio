import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import { PageHeader, SectionHeading } from './section-heading'

describe('SectionHeading', () => {
  it('renders a level 2 heading with a link', () => {
    render(<SectionHeading eyebrow="Work" title="Projects" href="/projects" />)

    expect(screen.getByRole('heading', { level: 2, name: 'Projects' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'View all' })).toHaveAttribute('href', '/projects')
    expect(screen.getByText('Work')).toBeInTheDocument()
  })

  it('has no link without an href', () => {
    render(<SectionHeading title="Toolkit" />)

    expect(screen.queryByRole('link')).not.toBeInTheDocument()
  })
})

describe('PageHeader', () => {
  it('renders the page title as a level 1 heading', () => {
    render(<PageHeader title="Blog" description="Notes." />)

    expect(screen.getByRole('heading', { level: 1, name: 'Blog' })).toBeInTheDocument()
    expect(screen.getByText('Notes.')).toBeInTheDocument()
  })
})
