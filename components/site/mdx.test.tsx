import { render, screen } from '@testing-library/react'
import type { ReactElement } from 'react'
import { describe, expect, it, vi } from 'vitest'

import { CustomMDX } from './mdx'

/** MDXRemote is an async Server Component, so resolve it before rendering. */
async function renderMDX(source: string) {
  const element = CustomMDX({ source }) as ReactElement<object>
  const Component = element.type as (props: object) => Promise<ReactElement>
  return render(await Component(element.props))
}

describe('CustomMDX', () => {
  it('gives headings an anchor id', async () => {
    await renderMDX("## What's here & there")

    const heading = screen.getByRole('heading', { level: 2 })
    expect(heading).toHaveAttribute('id', 'whats-here-and-there')
    expect(heading.querySelector('a.anchor')).toHaveAttribute('href', '#whats-here-and-there')
  })

  it.each([
    ['[Projects](/projects)', 'Projects', '/projects', null],
    ['[UI kit](/storybook)', 'UI kit', '/storybook', null],
    ['[Top](#top)', 'Top', '#top', null],
    ['[shadcn](https://ui.shadcn.com)', 'shadcn', 'https://ui.shadcn.com', '_blank'],
  ])('renders %s with the right target', async (source, name, href, target) => {
    await renderMDX(source)

    const link = screen.getByRole('link', { name })
    expect(link).toHaveAttribute('href', href)
    expect(link.getAttribute('target')).toBe(target)
  })

  it('highlights inline code', async () => {
    const { container } = await renderMDX('Run `const a = 1`')

    expect(container.querySelector('code .sh__token--keyword')).toHaveTextContent('const')
  })

  it('provides the custom components used in posts', async () => {
    await renderMDX('<Callout>Heads up</Callout>')

    expect(screen.getByText('Heads up').closest('[data-slot="card"]')).toBeInTheDocument()
  })

  it('passes data to <Table>', async () => {
    await renderMDX('<Table data={{ headers: ["Name"], rows: [["Sam"]] }} />')

    expect(screen.getByRole('columnheader', { name: 'Name' })).toBeInTheDocument()
    expect(screen.getByRole('cell', { name: 'Sam' })).toBeInTheDocument()
  })

  it('still blocks access to the environment from a post', async () => {
    vi.stubEnv('SECRET_FOR_TEST', 'do-not-print')

    const output = await renderMDX('Value: {process.env.SECRET_FOR_TEST}')
      .then(({ container }) => container.textContent)
      .catch(() => '')

    expect(output).not.toContain('do-not-print')
  })
})
