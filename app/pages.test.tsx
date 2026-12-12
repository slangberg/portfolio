import { render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'

import { TooltipProvider } from '@/components/ui/tooltip'
import { experience } from '@/content/resume'
import { siteConfig } from '@/content/site'
import { getAllProjects } from '@/lib/github'
import { expectNoA11yViolations } from '@/test/a11y'
import { makeProject } from '@/test/fixtures'
import BlogPage from './blog/page'
import NotFound from './not-found'
import HomePage from './page'
import ProjectsPage from './projects/page'
import ResumePage from './resume/page'

vi.mock('@/lib/github', () => ({ getAllProjects: vi.fn() }))

const renderPage = (page: React.ReactNode) => render(<TooltipProvider>{page}</TooltipProvider>)

const projects = [
  makeProject({ title: 'Featured', featured: true }),
  ...['One', 'Two', 'Three', 'Four', 'Five'].map((title) => makeProject({ title })),
]

describe('home page', () => {
  it('introduces the author and current job', async () => {
    vi.mocked(getAllProjects).mockResolvedValue(projects)

    renderPage(await HomePage())

    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(siteConfig.name)
    expect(screen.getByText(experience[0].company)).toBeInTheDocument()
  })

  it('shows featured projects plus the first four others', async () => {
    vi.mocked(getAllProjects).mockResolvedValue(projects)

    renderPage(await HomePage())

    for (const title of ['Featured', 'One', 'Four']) {
      expect(screen.getByText(title, { selector: '[data-slot="card-title"]' })).toBeInTheDocument()
    }
    expect(screen.queryByText('Five')).not.toBeInTheDocument()
  })

  it('drops the projects section when there are none', async () => {
    vi.mocked(getAllProjects).mockResolvedValue([])

    renderPage(await HomePage())

    expect(screen.queryByRole('heading', { name: 'Projects' })).not.toBeInTheDocument()
  })
})

describe('projects page', () => {
  it('lists every project and links to GitHub', async () => {
    vi.mocked(getAllProjects).mockResolvedValue(projects)

    renderPage(await ProjectsPage())

    expect(document.querySelectorAll('[data-slot="card-title"]')).toHaveLength(projects.length)
    expect(screen.getByRole('link', { name: 'All repositories on GitHub' })).toHaveAttribute(
      'href',
      `https://github.com/${siteConfig.githubUsername}?tab=repositories`
    )
    await expectNoA11yViolations()
  })
})

describe('blog page', () => {
  it('lists the posts in content/posts', async () => {
    renderPage(<BlogPage />)

    expect(screen.getByRole('heading', { level: 1, name: 'Blog' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: /Introducing My New Portfolio/ })).toBeInTheDocument()
    await expectNoA11yViolations()
  })
})

describe('resume page', () => {
  it('lists every job and offers printing', async () => {
    renderPage(<ResumePage />)

    for (const job of experience) {
      expect(screen.getAllByText(job.role).length).toBeGreaterThan(0)
    }
    expect(screen.getByRole('button', { name: 'Print / Save PDF' })).toBeInTheDocument()
    await expectNoA11yViolations()
  })

  it('does not publish a phone number', () => {
    renderPage(<ResumePage />)

    expect(document.body.textContent).not.toMatch(/\(?\b\d{3}\)?[-.\s]\d{3}[-.\s]\d{4}\b/)
  })
})

describe('not found page', () => {
  it('links home', () => {
    renderPage(<NotFound />)

    expect(screen.getByRole('link', { name: 'Back home' })).toHaveAttribute('href', '/')
  })
})
