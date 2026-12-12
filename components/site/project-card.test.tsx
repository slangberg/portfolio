import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'

import { makeProject } from '@/test/fixtures'
import { ProjectCard, ProjectGrid } from './project-card'

const screenshot = {
  image: '/projects/pokedex.jpg',
  alt: 'The app showing Charizard',
  width: 1600,
  height: 1025,
}

describe('ProjectCard', () => {
  it('shows the title, description, year and tags', () => {
    render(<ProjectCard project={makeProject({ tags: ['React', 'D3.js'] })} />)

    for (const text of ['Example project', 'What it does.', '2026', 'React', 'D3.js']) {
      expect(screen.getByText(text)).toBeInTheDocument()
    }
  })

  it('opens external links in a new tab', () => {
    render(
      <ProjectCard project={makeProject({ href: 'https://pinscape.io', hrefLabel: 'Visit' })} />
    )

    for (const name of ['Visit', 'Source']) {
      const link = screen.getByRole('link', { name })
      expect(link).toHaveAttribute('target', '_blank')
      expect(link).toHaveAttribute('rel', 'noopener noreferrer')
    }
  })

  it('keeps internal links in the same tab and defaults the label', () => {
    render(<ProjectCard project={makeProject({ href: '/storybook', repo: undefined })} />)

    expect(screen.getByRole('link', { name: 'Live site' })).not.toHaveAttribute('target')
    expect(screen.queryByRole('link', { name: 'Source' })).not.toBeInTheDocument()
  })

  it('omits the footer when there is nowhere to go', () => {
    render(<ProjectCard project={makeProject({ href: undefined, repo: undefined })} />)

    expect(screen.queryByRole('link')).not.toBeInTheDocument()
  })

  it('shows the language for regular cards and a badge for featured ones', () => {
    const language = { name: 'Dart', color: '#00B4AB' }
    const { rerender } = render(<ProjectCard project={makeProject({ language })} />)
    expect(screen.getByText('Dart')).toBeInTheDocument()

    rerender(<ProjectCard project={makeProject({ language, featured: true })} />)
    expect(screen.getByText('Featured')).toBeInTheDocument()
    expect(screen.queryByText('Dart')).not.toBeInTheDocument()
  })

  it('shows stars and forks only when there are some', () => {
    const { rerender } = render(<ProjectCard project={makeProject({ stars: 0, forks: 0 })} />)
    expect(screen.queryByTitle('Stars')).not.toBeInTheDocument()
    expect(screen.queryByTitle('Forks')).not.toBeInTheDocument()

    rerender(<ProjectCard project={makeProject({ stars: 3, forks: 2 })} />)
    expect(screen.getByTitle('Stars')).toHaveTextContent(/3\s*stars/)
    expect(screen.getByTitle('Forks')).toHaveTextContent(/2\s*forks/)
  })

  it('enlarges a screenshot preview in a lightbox', async () => {
    render(<ProjectCard project={makeProject({ title: 'Pokédex', preview: screenshot })} />)

    await userEvent.click(screen.getByRole('button', { name: 'Enlarge screenshot: Pokédex' }))

    const dialog = screen.getByRole('dialog', { name: screenshot.alt })
    expect(dialog).toHaveTextContent('Pokédex')
  })

  it('has a decorative, non-interactive preview for the UI kit', () => {
    render(<ProjectCard project={makeProject({ preview: 'components' })} />)

    // The specimen buttons are hidden from assistive technology.
    expect(screen.queryByRole('button')).not.toBeInTheDocument()
    expect(screen.getByText('Primary').closest('[aria-hidden]')).toHaveAttribute('inert')
  })
})

describe('ProjectGrid', () => {
  const spans = () =>
    [...document.querySelectorAll('.spotlight')].map((el) =>
      el.classList.contains('sm:col-span-2')
    )

  it('widens featured cards and an odd last regular card', () => {
    render(
      <ProjectGrid
        projects={[
          makeProject({ title: 'featured', featured: true }),
          makeProject({ title: 'one' }),
          makeProject({ title: 'two' }),
          makeProject({ title: 'three' }),
        ]}
      />
    )

    expect(spans()).toEqual([true, false, false, true])
  })

  it('leaves an even number of regular cards in two columns', () => {
    render(<ProjectGrid projects={[makeProject({ title: 'a' }), makeProject({ title: 'b' })]} />)

    expect(spans()).toEqual([false, false])
  })
})
