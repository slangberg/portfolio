import { describe, expect, it, vi } from 'vitest'

import { getAllProjects, getPinnedRepos, normalizeRepo, repoToProject } from './github'

const snapshot = vi.hoisted(() => {
  const repo = (name: string, extra: Record<string, unknown> = {}) => ({
    name,
    description: `${name} description`,
    url: `https://github.com/example/${name}`,
    homepageUrl: null,
    stars: 0,
    forks: 0,
    language: null,
    topics: ['from-github'],
    pushedAt: '2025-06-01T00:00:00Z',
    ...extra,
  })
  return [repo('Alpha'), repo('beta'), repo('gamma')]
})

vi.mock('@/content/pinned-repos.json', () => ({ default: snapshot }))

vi.mock('@/content/projects', () => {
  const project = (title: string, extra: Record<string, unknown> = {}) => ({
    title,
    description: 'Local description',
    year: '2026',
    tags: [],
    ...extra,
  })
  return {
    projects: [
      project('Local featured', { featured: true }),
      // Matches the pinned "Alpha" despite the case and trailing slash.
      project('Alpha, renamed', { repo: 'https://github.com/example/alpha/' }),
      project('Gamma, featured', {
        repo: 'https://github.com/example/gamma',
        featured: true,
        tags: ['local'],
      }),
      project('Local extra'),
    ],
    showLast: ['https://github.com/example/beta'],
  }
})

const graphQLRepo = {
  name: 'live',
  description: null,
  url: 'https://github.com/example/live',
  homepageUrl: '',
  stargazerCount: 7,
  forkCount: 1,
  pushedAt: '2026-01-05T00:00:00Z',
  primaryLanguage: { name: 'TypeScript', color: '#3178c6' },
  repositoryTopics: { nodes: [{ topic: { name: 'react' } }] },
}

function stubGitHub(body: unknown, status = 200) {
  const fetch = vi.fn().mockResolvedValue(new Response(JSON.stringify(body), { status }))
  vi.stubGlobal('fetch', fetch)
  return fetch
}

describe('normalizeRepo and repoToProject', () => {
  it('maps the GraphQL shape onto a project card', () => {
    const project = repoToProject(normalizeRepo(graphQLRepo))

    expect(project).toEqual({
      title: 'live',
      description: '',
      year: '2026',
      tags: ['react'],
      href: undefined,
      repo: 'https://github.com/example/live',
      language: { name: 'TypeScript', color: '#3178c6' },
      stars: 7,
      forks: 1,
    })
  })
})

describe('getPinnedRepos', () => {
  it('uses the committed snapshot without a token', async () => {
    vi.stubEnv('GITHUB_TOKEN', '')
    const fetch = stubGitHub({})

    expect(await getPinnedRepos()).toEqual(snapshot)
    expect(fetch).not.toHaveBeenCalled()
  })

  it('asks GitHub when there is a token, skipping empty nodes', async () => {
    vi.stubEnv('GITHUB_TOKEN', 'test-token')
    const fetch = stubGitHub({ data: { user: { pinnedItems: { nodes: [graphQLRepo, {}] } } } })

    const repos = await getPinnedRepos()

    expect(repos.map((r) => r.name)).toEqual(['live'])
    expect(fetch).toHaveBeenCalledWith(
      'https://api.github.com/graphql',
      expect.objectContaining({
        method: 'POST',
        headers: expect.objectContaining({ Authorization: 'bearer test-token' }),
        next: expect.objectContaining({ revalidate: 86400 }),
      })
    )
  })

  it.each([
    ['an HTTP error', {}, 500],
    ['a GraphQL error', { errors: [{ message: 'Bad credentials' }] }, 200],
  ])('falls back to the snapshot on %s', async (_case, body, status) => {
    vi.stubEnv('GITHUB_TOKEN', 'test-token')
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
    stubGitHub(body, status)

    expect(await getPinnedRepos()).toEqual(snapshot)
    expect(warn).toHaveBeenCalled()
  })
})

describe('getAllProjects', () => {
  it('orders featured first, then pinned, then the rest, with showLast at the end', async () => {
    vi.stubEnv('GITHUB_TOKEN', '')

    const titles = (await getAllProjects()).map((p) => p.title)

    expect(titles).toEqual([
      'Local featured',
      'Gamma, featured',
      'Alpha, renamed',
      'Local extra',
      'beta',
    ])
  })

  it('merges a local entry into its pinned repo instead of duplicating it', async () => {
    vi.stubEnv('GITHUB_TOKEN', '')

    const projects = await getAllProjects()

    const alpha = projects.find((p) => p.title === 'Alpha, renamed')!
    // Local fields win; empty local tags keep the GitHub topics.
    expect(alpha).toMatchObject({ description: 'Local description', tags: ['from-github'] })
    expect(projects.find((p) => p.title === 'Gamma, featured')!.tags).toEqual(['local'])
    expect(projects).toHaveLength(5)
  })
})
