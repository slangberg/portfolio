import { render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'

import { makePost } from '@/test/fixtures'
import { getBlogPosts } from '@/lib/posts'
import { PostList } from './post-list'

vi.mock('@/lib/posts', async (importOriginal) => ({
  ...(await importOriginal<typeof import('@/lib/posts')>()),
  getBlogPosts: vi.fn(),
}))

describe('PostList', () => {
  it('says so when there are no posts', () => {
    vi.mocked(getBlogPosts).mockReturnValue([])

    render(<PostList />)

    expect(screen.getByText('No posts yet.')).toBeInTheDocument()
  })

  it('links each post with its date and tags', () => {
    vi.mocked(getBlogPosts).mockReturnValue([makePost('first', { tags: ['Next.js'] })])

    render(<PostList />)

    expect(screen.getByRole('link')).toHaveAttribute('href', '/blog/first')
    expect(screen.getByText('March 15, 2026')).toHaveAttribute('datetime', '2026-03-15')
    expect(screen.getByText('Next.js')).toBeInTheDocument()
  })

  it('respects the limit', () => {
    vi.mocked(getBlogPosts).mockReturnValue([makePost('a'), makePost('b'), makePost('c')])

    render(<PostList limit={2} />)

    expect(screen.getAllByRole('link')).toHaveLength(2)
  })
})
