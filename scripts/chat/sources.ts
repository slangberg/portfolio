// Gathers everything the chatbot is allowed to know, as Documents. To teach it
// something new, add it here or drop a markdown file in content/chat/notes, then run
// `npm run chat:index`. Only public information belongs here.

import fs from 'node:fs'
import path from 'node:path'

import { projects } from '@/content/projects'
import { earlierExperience, education, experience, skills, summary } from '@/content/resume'
import { siteConfig } from '@/content/site'
import { getBlogPosts } from '@/lib/posts'
import type { Document } from '@/lib/chat/types'

// content/chat/sources.json: repository name -> files to read from it.
export type SourceList = { repos: Record<string, string[]> }

export const CHAT_DIR = path.join(process.cwd(), 'content', 'chat')
export const NOTES_DIR = path.join(CHAT_DIR, 'notes')
export const SOURCES_FILE = path.join(CHAT_DIR, 'sources.json')
export const INDEX_FILE = path.join(CHAT_DIR, 'index.json')

export function readSourceList(file = SOURCES_FILE): SourceList {
  return JSON.parse(fs.readFileSync(file, 'utf8')) as SourceList
}

// One document per job, so a question about one employer finds just that job.
function resumeDocuments(): Document[] {
  const name = siteConfig.name
  // Fills in what every resume document shares.
  const doc = (title: string, text: string): Document => ({
    source: 'resume',
    title: `${name} resume › ${title}`,
    url: '/resume',
    text,
    format: 'text',
  })

  return [
    doc('Summary', summary),
    ...experience.map((job) =>
      doc(
        `${job.role} at ${job.company}`,
        [
          `${name} was ${job.role} at ${job.company} from ${job.start} to ${job.end}${job.location ? ` (${job.location})` : ''}.`,
          job.highlights.map((h) => `- ${h}`).join('\n'),
          job.stack ? `Technologies: ${job.stack.join(', ')}.` : '',
        ]
          .filter(Boolean)
          .join('\n\n')
      )
    ),
    ...earlierExperience.map((job) =>
      doc(
        `${job.role} at ${job.company}`,
        `${name} was ${job.role} at ${job.company} from ${job.start} to ${job.end}. ${job.description}`
      )
    ),
    doc(
      'Education',
      education
        .map((e) => `${e.degree}, ${e.school}, ${e.end}.${e.notes ? ` ${e.notes}.` : ''}`)
        .join('\n')
    ),
    doc(
      'Skills',
      Object.entries(skills)
        .map(([group, list]) => `${group}: ${list.join(', ')}.`)
        .join('\n')
    ),
  ]
}

// Who Sam is and how to get in touch.
function siteDocuments(): Document[] {
  const { name, role, location, email, description, links } = siteConfig
  return [
    {
      source: 'site',
      title: `About ${name}`,
      url: '/',
      format: 'text',
      text: [
        `${name} is a ${role} based in ${location}.`,
        description,
        `Contact: ${email}. GitHub: ${links.github}. LinkedIn: ${links.linkedin}.`,
      ].join('\n\n'),
    },
  ]
}

// One document for each entry on the projects page.
function projectDocuments(): Document[] {
  return projects.map((p) => ({
    source: 'projects',
    title: `Project › ${p.title}`,
    url: '/projects',
    format: 'text',
    text: [
      p.description,
      `Year: ${p.year}. Built with: ${p.tags.join(', ')}.`,
      [p.href && `Link: ${p.href}`, p.repo && `Source: ${p.repo}`].filter(Boolean).join('\n'),
    ]
      .filter(Boolean)
      .join('\n\n'),
  }))
}

// Every blog post on the site.
function postDocuments(): Document[] {
  return getBlogPosts().map((post) => ({
    source: `post:${post.slug}`,
    title: `Blog › ${post.metadata.title}`,
    url: `/blog/${post.slug}`,
    format: 'mdx',
    text: post.content,
  }))
}

// Extra markdown files for facts that aren't anywhere else on the site.
export function noteDocuments(dir = NOTES_DIR): Document[] {
  if (!fs.existsSync(dir)) return []
  return fs
    .readdirSync(dir)
    .filter((file) => file.endsWith('.md'))
    .sort()
    .map((file) => ({
      source: `note:${file}`,
      title: `Notes about ${siteConfig.name} › ${path.basename(file, '.md')}`,
      format: 'markdown',
      text: fs.readFileSync(path.join(dir, file), 'utf8'),
    }))
}

/** Everything that lives in this repo, so it can be read without the network. */
export function localDocuments(notesDir = NOTES_DIR): Document[] {
  return [
    ...siteDocuments(),
    ...resumeDocuments(),
    ...projectDocuments(),
    ...postDocuments(),
    ...noteDocuments(notesDir),
  ]
}

// Downloads a file from one of the public GitHub repositories.
export async function fetchRepoDocument(repo: string, file: string): Promise<Document> {
  const owner = siteConfig.githubUsername
  const res = await fetch(`https://raw.githubusercontent.com/${owner}/${repo}/HEAD/${file}`)
  // Fail loudly: skipping would silently drop the file from the index.
  if (!res.ok) throw new Error(`Could not fetch ${repo}/${file}: GitHub responded ${res.status}`)
  return {
    source: `repo:${repo}/${file}`,
    title: `${repo} › ${file}`,
    url: `https://github.com/${owner}/${repo}/blob/HEAD/${file}`,
    format: 'markdown',
    text: await res.text(),
  }
}

// The local sources plus the listed repository files, fetched in parallel.
export async function collectDocuments(list = readSourceList()): Promise<Document[]> {
  const remote = Object.entries(list.repos).flatMap(([repo, files]) =>
    files.map((file) => fetchRepoDocument(repo, file))
  )
  return [...localDocuments(), ...(await Promise.all(remote))]
}
