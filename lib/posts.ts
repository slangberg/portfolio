import fs from 'node:fs'
import path from 'node:path'

export type PostMetadata = {
  title: string
  publishedAt: string
  summary: string
  image?: string
  tags?: string[]
}

export type Post = {
  slug: string
  metadata: PostMetadata
  content: string
}

const POSTS_DIR = path.join(process.cwd(), 'content', 'posts')

function parseFrontmatter(fileContent: string) {
  const frontmatterRegex = /---\s*([\s\S]*?)\s*---/
  const match = frontmatterRegex.exec(fileContent)
  const block = match?.[1] ?? ''
  const content = fileContent.replace(frontmatterRegex, '').trim()
  const metadata: Record<string, unknown> = {}

  for (const line of block.trim().split('\n')) {
    const [key, ...rest] = line.split(': ')
    if (!key) continue
    let value = rest.join(': ').trim().replace(/^['"](.*)['"]$/, '$1')
    if (key.trim() === 'tags') {
      metadata.tags = value
        .replace(/^\[|\]$/g, '')
        .split(',')
        .map((t) => t.trim().replace(/^['"](.*)['"]$/, '$1'))
        .filter(Boolean)
      continue
    }
    metadata[key.trim()] = value
  }

  return { metadata: metadata as PostMetadata, content }
}

export function getBlogPosts(): Post[] {
  if (!fs.existsSync(POSTS_DIR)) return []
  return fs
    .readdirSync(POSTS_DIR)
    .filter((file) => path.extname(file) === '.mdx')
    .map((file) => {
      const raw = fs.readFileSync(path.join(POSTS_DIR, file), 'utf-8')
      const { metadata, content } = parseFrontmatter(raw)
      return { slug: path.basename(file, '.mdx'), metadata, content }
    })
    .sort(
      (a, b) =>
        new Date(b.metadata.publishedAt).getTime() -
        new Date(a.metadata.publishedAt).getTime()
    )
}

export function getBlogPost(slug: string) {
  return getBlogPosts().find((post) => post.slug === slug)
}

// Lives in its own file so client components can use it without `node:fs`.
export { formatDate } from './format-date'
