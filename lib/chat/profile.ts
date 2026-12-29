// A short fact sheet built from the site's own content files, so it stays right when
// the resume changes. It is sent with every question the model answers.

import { projects } from '@/content/projects'
import { earlierExperience, education, experience, skills, summary } from '@/content/resume'
import { siteConfig } from '@/content/site'

/**
 * When React first appears in a job's stack. The models can't work this out:
 * stacks aren't in the profile, and they don't know today's date.
 */
function reactExperience(now = new Date()) {
  // Newest first, so the last match is the earliest.
  const first = experience.filter((job) => job.stack?.includes('React')).at(-1)
  // No job lists React, so say nothing.
  if (!first) return []
  // Whole years, rounded down.
  const years = Math.floor((now.getTime() - Date.parse(`1 ${first.start}`)) / (365.25 * 24 * 60 * 60 * 1000))
  return [`React: used professionally since ${first.start} (${first.company}), ${years} years.`]
}

/**
 * Facts that go into every prompt. Search is weak at summary questions such as
 * "where does Sam work now?", which no single chunk answers.
 */
export function buildProfile() {
  // `current` is the jobs still in progress.
  const { name, role, location, email, links } = siteConfig
  const current = experience.filter((job) => job.end === 'Present')

  // One fact or list per line, joined into plain text at the end.
  return [
    `Name: ${name}. Title: ${role}. Based in ${location}.`,
    `Email: ${email}. GitHub: ${links.github}. LinkedIn: ${links.linkedin}.`,
    ...current.map((job) => `Current job: ${job.role} at ${job.company}, since ${job.start}.`),
    `Summary: ${summary}`,
    ...reactExperience(),
    `Work history, newest first:\n${[...experience, ...earlierExperience]
      .map((job) => `- ${job.role}, ${job.company} (${job.start} to ${job.end})`)
      .join('\n')}`,
    `Education: ${education.map((e) => `${e.degree}, ${e.school} (${e.end})`).join('; ')}.`,
    `Skills: ${Object.values(skills).flat().join(', ')}.`,
    // Titles with their live and source links, so answers can link to them.
    `Projects:\n${projects
      .map((p) => {
        const links = [p.href, p.repo].filter(Boolean).join(' , ')
        return `- ${p.title}${links ? `: ${links}` : ''}`
      })
      .join('\n')}`,
  ].join('\n')
}
