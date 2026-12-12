/** Checks on the hand-edited files in content/, so a typo fails here and not in production. */
import fs from 'node:fs'
import path from 'node:path'
import { describe, expect, it } from 'vitest'

import { getBlogPosts } from '@/lib/posts'
import snapshot from './pinned-repos.json'
import { projects, showLast } from './projects'
import { siteConfig } from './site'

const publicFile = (url: string) => path.join(process.cwd(), 'public', url)

/** Pixel size from a PNG or JPEG header. */
function imageSize(file: string) {
  const data = fs.readFileSync(file)
  if (data.subarray(1, 4).toString() === 'PNG') {
    return { width: data.readUInt32BE(16), height: data.readUInt32BE(20) }
  }
  // JPEG: walk the segments to the start-of-frame marker.
  for (let i = 2; i < data.length; i += 2 + data.readUInt16BE(i + 2)) {
    if (data[i + 1] >= 0xc0 && data[i + 1] <= 0xc3) {
      return { width: data.readUInt16BE(i + 7), height: data.readUInt16BE(i + 5) }
    }
  }
  throw new Error(`Unrecognised image: ${file}`)
}

const screenshots = projects.flatMap((p) =>
  typeof p.preview === 'object' ? [{ title: p.title, ...p.preview }] : []
)

describe('projects', () => {
  it.each(projects.map((p) => [p.title, p] as const))('%s is complete', (_title, project) => {
    expect(project.description).not.toBe('')
    expect(project.year).toMatch(/^\d{4}$/)
    for (const url of [project.href, project.repo]) {
      if (url) expect(url).toMatch(/^(https:\/\/|\/)/)
    }
  })

  it.each(screenshots.map((s) => [s.title, s] as const))(
    '%s has a screenshot with the stated size',
    (_title, { image, alt, width, height }) => {
      expect(alt).not.toBe('')
      expect(imageSize(publicFile(image))).toEqual({ width, height })
    }
  )

  it('only reorders repos that exist', () => {
    const known = [...projects.map((p) => p.repo), ...snapshot.map((r) => r.url)]

    for (const repo of showLast) expect(known).toContain(repo)
  })
})

describe('posts', () => {
  it.each(getBlogPosts().map((p) => [p.slug, p] as const))(
    '%s has a title, date and summary',
    (_slug, { metadata }) => {
      expect(metadata.title).toBeTruthy()
      expect(metadata.summary).toBeTruthy()
      expect(metadata.publishedAt).toMatch(/^\d{4}-\d{2}-\d{2}/)
      expect(Number.isNaN(Date.parse(metadata.publishedAt))).toBe(false)
    }
  )
})

describe('site config', () => {
  it('points at an avatar that exists', () => {
    expect(fs.existsSync(publicFile(siteConfig.avatar))).toBe(true)
  })
})
