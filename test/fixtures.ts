import type { Project } from '@/content/projects'
import type { Post } from '@/lib/posts'

export function makeProject(overrides: Partial<Project> = {}): Project {
  return {
    title: 'Example project',
    description: 'What it does.',
    year: '2026',
    tags: ['React'],
    repo: `https://github.com/example/${overrides.title ?? 'project'}`,
    ...overrides,
  }
}

export function makePost(slug: string, metadata: Partial<Post['metadata']> = {}): Post {
  return {
    slug,
    content: 'Body',
    metadata: {
      title: `Title of ${slug}`,
      publishedAt: '2026-03-15',
      summary: `Summary of ${slug}`,
      ...metadata,
    },
  }
}
