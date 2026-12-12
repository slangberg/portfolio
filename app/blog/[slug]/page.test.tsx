import { render, screen } from '@testing-library/react'
import { notFound } from 'next/navigation'
import { describe, expect, it, vi } from 'vitest'

import { baseUrl } from '@/content/site'
import { getBlogPost, getBlogPosts } from '@/lib/posts'
import { makePost } from '@/test/fixtures'
import BlogPostPage, { generateMetadata, generateStaticParams } from './page'

vi.mock('next/navigation', () => ({
  notFound: vi.fn(() => {
    throw new Error('NEXT_NOT_FOUND')
  }),
}))
// The MDX renderer is async and covered in components/site/mdx.test.tsx.
vi.mock('@/components/site/mdx', () => ({
  CustomMDX: ({ source }: { source: string }) => <p>{source}</p>,
}))
vi.mock('@/lib/posts', async (importOriginal) => ({
  ...(await importOriginal<typeof import('@/lib/posts')>()),
  getBlogPost: vi.fn(),
  getBlogPosts: vi.fn(),
}))

const params = (slug: string) => ({ params: Promise.resolve({ slug }) })
const post = makePost('hello', { title: 'Hello & welcome', tags: ['News'] })

describe('blog post page', () => {
  it('pre-renders one page per post', () => {
    vi.mocked(getBlogPosts).mockReturnValue([post, makePost('second')])

    expect(generateStaticParams()).toEqual([{ slug: 'hello' }, { slug: 'second' }])
  })

  it('builds social metadata with a generated image', async () => {
    vi.mocked(getBlogPost).mockReturnValue(post)

    const metadata = await generateMetadata(params('hello'))

    expect(metadata.title).toBe('Hello & welcome')
    expect(metadata.openGraph).toMatchObject({
      type: 'article',
      url: `${baseUrl}/blog/hello`,
      images: [{ url: `${baseUrl}/og?title=Hello%20%26%20welcome` }],
    })
  })

  it('prefers the image from the post', async () => {
    vi.mocked(getBlogPost).mockReturnValue(makePost('hello', { image: '/cover.png' }))

    const metadata = await generateMetadata(params('hello'))

    expect(metadata.twitter).toMatchObject({ images: ['/cover.png'] })
  })

  it('has no metadata for an unknown slug', async () => {
    vi.mocked(getBlogPost).mockReturnValue(undefined)

    expect(await generateMetadata(params('nope'))).toEqual({})
  })

  it('renders the post with structured data', async () => {
    vi.mocked(getBlogPost).mockReturnValue(post)

    const { container } = render(await BlogPostPage(params('hello')))

    expect(screen.getByRole('heading', { level: 1, name: 'Hello & welcome' })).toBeInTheDocument()
    expect(screen.getByText('Body')).toBeInTheDocument()
    const jsonLd = JSON.parse(
      container.querySelector('script[type="application/ld+json"]')!.textContent!
    )
    expect(jsonLd).toMatchObject({ '@type': 'BlogPosting', headline: 'Hello & welcome' })
  })

  it('404s for an unknown slug', async () => {
    vi.mocked(getBlogPost).mockReturnValue(undefined)

    await expect(BlogPostPage(params('nope'))).rejects.toThrow('NEXT_NOT_FOUND')
    expect(notFound).toHaveBeenCalled()
  })
})
